import React, { useState, useEffect } from 'react';
import { Terminal, Play, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import gameService from '../../../services/gameService';
import gameAudio from '../../../utils/gameAudio';
import { highlightCodeText, getExtensionForTech } from '../utils/codeHighlighter';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

const FALLBACK_PREDICTOR_CHALLENGES = [
    {
        id: 'op_1',
        title: 'Asynchronous Closure with Var',
        language: 'javascript',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Intermediate',
        description: 'Trace the event loop and predict the exact console output.',
        code: `for (var i = 0; i < 3; i++) {\n    setTimeout(() => console.log(i), 10);\n}`,
        options: [
            '0, 1, 2',
            '3, 3, 3',
            'undefined, undefined, undefined',
            '0, 0, 0'
        ],
        solution: '3, 3, 3',
        explanation: 'Because `var` is function-scoped rather than block-scoped, all timeouts reference the same mutable variable `i`. By the time the callbacks execute, `i` equals 3.',
        points: 200
    },
    {
        id: 'op_2',
        title: 'Python Mutable Reference Assignment',
        language: 'python',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Beginner',
        description: 'Determine the printed list length after mutating `b`.',
        code: `a = [1, 2, 3]\nb = a\nb.append(4)\nprint(len(a))`,
        options: ['3', '4', 'TypeError', 'None'],
        solution: '4',
        explanation: 'In Python, assigning `b = a` creates a new reference to the same underlying list in memory. Calling `b.append(4)` mutates that shared object, so `len(a)` becomes 4.',
        points: 100
    },
    {
        id: 'op_3',
        title: 'JavaScript Type Coercion Math',
        language: 'javascript',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Beginner',
        description: 'Evaluate mixed string/number subtraction and concatenation.',
        code: `const result = "5" - 2 + "3";\nconsole.log(result);`,
        options: ['"33"', '6', '"523"', 'NaN'],
        solution: '"33"',
        explanation: 'The subtraction operator `-` coerces `"5"` into numeric 5, yielding 3. Then `+` with string `"3"` coerces 3 into `"3"`, resulting in `"33"`.',
        points: 100
    },
    {
        id: 'op_4',
        title: 'SQL Left Join Row Count',
        language: 'sql',
        technology: 'sql',
        technologyName: 'SQL',
        difficulty: 'Advanced',
        description: 'Predict the result set returned when the right table has zero rows.',
        code: `-- Users: 3 rows | Orders: 0 rows\nSELECT u.name, o.order_id\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id;`,
        options: [
            '3 rows with NULL for o.order_id',
            '0 rows',
            'Error: Empty table join',
            '1 row'
        ],
        solution: '3 rows with NULL for o.order_id',
        explanation: 'A LEFT JOIN always retains all rows from the left table (`users`). Even when `orders` has zero matching records, all 3 user rows return with NULL for order columns.',
        points: 300
    }
];

export const OutputPredictorEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    gameSlug = 'output-predictor',
    sidebarExtras = null
}) => {
    const [challenges, setChallenges] = useState(FALLBACK_PREDICTOR_CHALLENGES);
    const [challengeIdx, setChallengeIdx] = useState(0);
    const [selectedOption, setSelectedOption] = useState(null);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [verificationResult, setVerificationResult] = useState(null);
    const [isValidating, setIsValidating] = useState(false);
    const [loading, setLoading] = useState(true);
    const [score, setScore] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    useEffect(() => {
        let isMounted = true;
        async function loadChallenges() {
            setLoading(true);
            try {
                const targetSlug = gameSlug || 'output-predictor';
                const res = await gameService.getChallenges(targetSlug, {
                    technology: technology && technology !== 'all' ? technology : undefined,
                    difficulty: difficulty && difficulty !== 'All Levels' ? difficulty : undefined
                });

                if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
                    const parsed = res.data.map(item => ({
                        ...item,
                        code: item.code || item.content || '// Code snippet',
                        options: Array.isArray(item.options) && item.options.length > 0
                            ? item.options
                            : ['Output A', 'Output B', 'Output C', 'Output D'],
                        explanation: item.explanation || 'Code execution traces to this specific result.'
                    }));

                    if (isMounted) {
                        setChallenges(parsed);
                        setChallengeIdx(0);
                        setSelectedOption(null);
                        setIsSubmitted(false);
                        setVerificationResult(null);
                    }
                } else {
                    const filtered = FALLBACK_PREDICTOR_CHALLENGES.filter(c => {
                        const techMatch = !technology || technology === 'all' || c.technology === technology.toLowerCase();
                        const diffMatch = !difficulty || difficulty === 'All Levels' || c.difficulty.toLowerCase() === difficulty.toLowerCase();
                        return techMatch && diffMatch;
                    });
                    if (isMounted) {
                        setChallenges(filtered.length > 0 ? filtered : FALLBACK_PREDICTOR_CHALLENGES);
                        setChallengeIdx(0);
                        setSelectedOption(null);
                        setIsSubmitted(false);
                        setVerificationResult(null);
                    }
                }
            } catch (err) {
                console.warn('[OutputPredictor] Using fallback challenges:', err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        loadChallenges();
        return () => { isMounted = false; };
    }, [technology, difficulty, gameSlug]);

    const challenge = challenges[challengeIdx] || FALLBACK_PREDICTOR_CHALLENGES[0];

    const handleSelect = (opt) => {
        if (isSubmitted || isPaused || isValidating) return;
        setSelectedOption(opt);
        gameAudio.playMove();
    };

    const handleSubmit = async () => {
        if (!selectedOption || isSubmitted || isPaused || isValidating) return;

        setIsValidating(true);
        let isMatch = false;
        let explanation = challenge.explanation;
        let expectedSolution = challenge.solution || '';

        try {
            const targetSlug = gameSlug || 'output-predictor';
            const res = await gameService.verifyChallenge(targetSlug, challenge.id, selectedOption);
            if (res && typeof res.isCorrect === 'boolean') {
                isMatch = res.isCorrect;
                if (res.explanation) explanation = res.explanation;
                if (res.solution) expectedSolution = res.solution;
            } else if (challenge.solution) {
                isMatch = String(selectedOption).trim().toLowerCase() === String(challenge.solution).trim().toLowerCase();
            }
        } catch {
            isMatch = challenge.solution ? (String(selectedOption).trim().toLowerCase() === String(challenge.solution).trim().toLowerCase()) : false;
        }

        setVerificationResult({ isMatch, explanation, expectedSolution });
        setIsSubmitted(true);
        setIsValidating(false);

        if (isMatch) {
            const pts = challenge.points || 200;
            const newScore = score + pts;
            setScore(newScore);
            setCorrectCount(prev => prev + 1);
            gameAudio.playSuccess();
            if (onScoreUpdate) onScoreUpdate(newScore);
        } else {
            gameAudio.playError();
        }
    };

    const handleNext = () => {
        if (challengeIdx + 1 < challenges.length) {
            setChallengeIdx(prev => prev + 1);
            setSelectedOption(null);
            setIsSubmitted(false);
            setVerificationResult(null);
        } else {
            gameAudio.playGameOver();
            if (onGameOver) {
                const total = challenges.length;
                const accuracy = total > 0 ? Math.min(100, Math.round((correctCount / total) * 100)) : 100;
                onGameOver({
                    score,
                    accuracy,
                    metadata: { challengesCompleted: total, correctCount, technology }
                });
            }
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-14 bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] rounded-2xl shadow-sm w-full">
                <div className="w-12 h-12 rounded-xl bg-[#D0E8DC] dark:bg-[#15503E] flex items-center justify-center mb-3">
                    <Loader2 size={24} className="animate-spin text-[#003224] dark:text-[#99D3BA]" />
                </div>
                <p className="text-sm font-bold text-[#191C1B] dark:text-[#E1E3E0]">
                    Loading {technology && technology !== 'all' ? technology : 'code'} predictor challenges...
                </p>
            </div>
        );
    }

    const isCorrect = verificationResult ? verificationResult.isMatch : (selectedOption === challenge.solution);
    const techKey = String(challenge.technology || challenge.language || 'javascript').toLowerCase().trim();
    const techDisplay = challenge.technologyName || (challenge.language ? String(challenge.language).toUpperCase() : 'Code');
    const fileLabel = getExtensionForTech(techKey, 'snippet.code');
    const challengePoints = challenge.points || 200;
    const codeLines = String(challenge.code || '').split('\n');

    const outputSelectorSlot = (
        <div className="px-5 py-4 bg-[#F8FAF6] dark:bg-[#141816] border-t border-[#C0C9C3] dark:border-[#404944] flex flex-col gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#404944] dark:text-[#C0C9C3]">
                Select Expected Output
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {challenge.options.map((opt, idx) => {
                    const isSelected = selectedOption === opt;
                    const isWrongSelection = isSubmitted && isSelected && !isCorrect;
                    const isVerifiedCorrect = isSubmitted && isSelected && isCorrect;

                    return (
                        <button
                            key={`${opt}_${idx}`}
                            type="button"
                            onClick={() => handleSelect(opt)}
                            disabled={isSubmitted || isPaused || isValidating}
                            className={`min-h-[44px] px-3.5 py-2.5 rounded-lg border font-mono text-xs sm:text-sm text-left font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 disabled:cursor-default ${
                                isVerifiedCorrect
                                    ? 'bg-[#15503E] border-[#99D3BA] text-white'
                                    : isWrongSelection
                                    ? 'bg-[#FFDAD6] border-[#BA1A1A] text-[#93000A]'
                                    : isSelected
                                    ? 'bg-[#003224] border-[#003224] text-white dark:bg-[#99D3BA] dark:border-[#99D3BA] dark:text-[#003829]'
                                    : 'bg-white dark:bg-[#191C1B] border-[#C0C9C3] dark:border-[#404944] text-[#191C1B] dark:text-[#E1E3E0] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29]'
                            }`}
                        >
                            <span className="break-words">{opt}</span>
                            {isVerifiedCorrect && <CheckCircle2 size={15} className="text-[#99D3BA] shrink-0" />}
                            {isWrongSelection && <XCircle size={15} className="text-[#BA1A1A] shrink-0" />}
                        </button>
                    );
                })}
            </div>
        </div>
    );

    return (
        <GameLayout
            motionKey={challenge.id || challengeIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Output prediction workspace"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={challengeIdx + 1}
                    totalChallenges={challenges.length}
                    technologySlug={techKey}
                    technologyName={techDisplay}
                    difficulty={challenge.difficulty || difficulty || 'All Levels'}
                    points={challengePoints}
                    title={challenge.title}
                    description={challenge.description || 'Trace the execution flow and predict the exact terminal output before code runs.'}
                    progressLabel="Predictor"
                    score={score}
                    hint={challenge.hints}
                />
            }
        >
            <GameWorkspace
                fileName={fileLabel}
                techLabel={techDisplay}
                modeLabel="Predict output"
                headerIcon={Terminal}
                controlsSlot={outputSelectorSlot}
                footerSlot={
                    <GameActionButtons
                        helperText={
                            selectedOption
                                ? <>Selected: <code className="font-mono font-bold text-[#003224] dark:text-[#99D3BA]">{selectedOption}</code></>
                                : 'Choose the predicted output above'
                        }
                        showReset={!isSubmitted}
                        onReset={() => setSelectedOption(null)}
                        resetDisabled={!selectedOption || isValidating}
                        onPrimary={isSubmitted ? handleNext : handleSubmit}
                        primaryLabel={
                            isSubmitted
                                ? challengeIdx + 1 < challenges.length
                                    ? 'Next Snippet'
                                    : 'Finish Round'
                                : 'Verify Output'
                        }
                        primaryIcon={isSubmitted ? undefined : Play}
                        primaryDisabled={!isSubmitted && (!selectedOption || isPaused || isValidating)}
                        primaryLoading={isValidating}
                        isNextState={isSubmitted}
                    />
                }
            >
                <div className="py-5 font-mono text-xs sm:text-sm leading-6 overflow-x-auto">
                    <div className="min-w-fit">
                        {codeLines.map((line, idx) => (
                            <div key={idx} className="flex items-center px-5 py-0.5">
                                <span className="w-8 text-xs select-none tabular-nums shrink-0 text-[#7EB7A0]">
                                    {idx + 1}
                                </span>
                                <pre className="whitespace-pre font-mono m-0 flex-1">
                                    {highlightCodeText(line, `op_${idx}`) || ' '}
                                </pre>
                            </div>
                        ))}
                    </div>
                </div>

                {isSubmitted && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status={isCorrect ? 'correct' : 'incorrect'}
                            title={
                                isCorrect
                                    ? `Correct Prediction! (+${challengePoints} pts)`
                                    : `Incorrect Prediction${
                                          verificationResult?.expectedSolution
                                              ? ` (Expected: ${verificationResult.expectedSolution})`
                                              : ''
                                      }`
                            }
                            message={verificationResult?.explanation || challenge.explanation}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default OutputPredictorEngine;
