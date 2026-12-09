import React, { useState, useEffect } from 'react';
import { Bug, Loader2 } from 'lucide-react';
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

const FALLBACK_BUG_CHALLENGES = [
    {
        id: 'ftb_1',
        title: 'Off-By-One Array Bound',
        language: 'javascript',
        category: 'Logic Error',
        difficulty: 'Beginner',
        technology: 'javascript',
        technologyName: 'JavaScript',
        description: 'Inspect the code lines and click the exact line containing the runtime bug.',
        code: [
            'function sumArray(numbers) {',
            '    let total = 0;',
            '    for (let i = 0; i <= numbers.length; i++) {',
            '        total += numbers[i];',
            '    }',
            '    return total;',
            '}'
        ],
        bugLine: 3,
        fix: 'for (let i = 0; i < numbers.length; i++) {',
        hints: 'Check the loop termination condition against 0-based array indexing.',
        explanation: 'Line 3 uses `i <= numbers.length`. Since JS arrays are 0-indexed, `numbers[numbers.length]` evaluates to `undefined`, yielding NaN when added to total.',
        points: 100
    },
    {
        id: 'ftb_2',
        title: 'Mutable Default Argument',
        language: 'python',
        category: 'Reference Bug',
        difficulty: 'Intermediate',
        technology: 'python',
        technologyName: 'Python',
        description: 'Identify the line that causes user roles to leak across function calls.',
        code: [
            'def register_user(username, roles=[]):',
            '    roles.append("member")',
            '    return {"user": username, "roles": roles}',
            '',
            'u1 = register_user("alice")',
            'u2 = register_user("bob")'
        ],
        bugLine: 1,
        fix: 'def register_user(username, roles=None):  # initialize roles = [] inside',
        hints: 'Python evaluates default parameter values once at function definition time.',
        explanation: 'Line 1 uses a mutable list `roles=[]` as a default parameter. In Python, default arguments are shared across all calls unless initialized inside the body.',
        points: 200
    },
    {
        id: 'ftb_3',
        title: 'Unaggregated Non-Grouped Column',
        language: 'sql',
        category: 'Semantic Error',
        difficulty: 'Advanced',
        technology: 'sql',
        technologyName: 'SQL',
        description: 'Spot the SQL clause missing a required grouping column.',
        code: [
            'SELECT department, role, COUNT(*)',
            'FROM staff',
            'WHERE is_active = true',
            'GROUP BY department;',
            ''
        ],
        bugLine: 4,
        fix: 'GROUP BY department, role;',
        hints: 'Every non-aggregated column in SELECT must appear in GROUP BY.',
        explanation: 'Line 4 only groups by `department`, but `role` is included in SELECT without an aggregate function. SQL requires all unaggregated selected columns in GROUP BY.',
        points: 300
    },
    {
        id: 'ftb_4',
        title: 'Loose String Equality Pitfall',
        language: 'php',
        category: 'Type Coercion',
        difficulty: 'Beginner',
        technology: 'php',
        technologyName: 'PHP',
        description: 'Find the security bug in this credential verification helper.',
        code: [
            'function authenticate($inputHash, $secretHash) {',
            '    if ($inputHash == $secretHash) {',
            '        return "ACCESS_GRANTED";',
            '    }',
            '    return "ACCESS_DENIED";',
            '}'
        ],
        bugLine: 2,
        fix: 'if (hash_equals($secretHash, $inputHash)) {',
        hints: 'Loose comparisons in PHP can perform unexpected type juggling.',
        explanation: 'Line 2 uses loose equality `==` which is vulnerable to type juggling and timing attacks. Always use `hash_equals()` for credential tokens in PHP.',
        points: 100
    }
];

export const FindTheBugEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [challenges, setChallenges] = useState(FALLBACK_BUG_CHALLENGES);
    const [challengeIdx, setChallengeIdx] = useState(0);
    const [selectedLine, setSelectedLine] = useState(null);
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
                const res = await gameService.getChallenges('find-the-bug', {
                    technology: technology && technology !== 'all' ? technology : undefined,
                    difficulty: difficulty && difficulty !== 'All Levels' ? difficulty : undefined
                });

                if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
                    const parsed = res.data.map(item => {
                        let lines = [];
                        if (Array.isArray(item.code)) {
                            lines = item.code;
                        } else if (typeof item.code === 'string' && item.code.trim() && !item.code.trim().startsWith('{')) {
                            lines = item.code.split('\n').map(l => l.replace(/^\d+:\s*/, ''));
                        } else if (typeof item.content === 'string') {
                            try {
                                const json = JSON.parse(item.content);
                                lines = json.lines || (typeof json.code === 'string' ? json.code.split('\n') : json.code) || [];
                            } catch {
                                lines = item.content.split('\n').map(l => l.replace(/^\d+:\s*/, ''));
                            }
                        }

                        return {
                            ...item,
                            category: item.category || 'Logic & Syntax',
                            code: lines.length > 0 ? lines : ['// No code lines provided'],
                            bugLine: item.bugLine || (item.solution ? Number(item.solution) : null),
                            fix: item.fix || item.hints || 'Review language documentation for exact syntax.',
                            explanation: item.explanation || 'Identified bug disrupts expected execution flow.'
                        };
                    });

                    if (isMounted) {
                        setChallenges(parsed);
                        setChallengeIdx(0);
                        setSelectedLine(null);
                        setIsSubmitted(false);
                        setVerificationResult(null);
                    }
                } else {
                    const filtered = FALLBACK_BUG_CHALLENGES.filter(c => {
                        const techMatch = !technology || technology === 'all' || c.technology === technology.toLowerCase();
                        const diffMatch = !difficulty || difficulty === 'All Levels' || c.difficulty.toLowerCase() === difficulty.toLowerCase();
                        return techMatch && diffMatch;
                    });
                    if (isMounted) {
                        setChallenges(filtered.length > 0 ? filtered : FALLBACK_BUG_CHALLENGES);
                        setChallengeIdx(0);
                        setSelectedLine(null);
                        setIsSubmitted(false);
                        setVerificationResult(null);
                    }
                }
            } catch (err) {
                console.warn('[FindTheBug] Using fallback challenges:', err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        loadChallenges();
        return () => { isMounted = false; };
    }, [technology, difficulty]);

    const currentChallenge = challenges[challengeIdx] || FALLBACK_BUG_CHALLENGES[0];

    const handleLineClick = (lineNum) => {
        if (isSubmitted || isPaused || isValidating) return;
        setSelectedLine(lineNum);
        gameAudio.playMove();
    };

    const handleSubmit = async () => {
        if (!selectedLine || isSubmitted || isPaused || isValidating) return;

        setIsValidating(true);
        let isCorrect = false;
        let explanation = currentChallenge.explanation;
        const fix = currentChallenge.fix;
        let bugLine = currentChallenge.bugLine;

        try {
            const res = await gameService.verifyChallenge('find-the-bug', currentChallenge.id, selectedLine);
            if (res && typeof res.isCorrect === 'boolean') {
                isCorrect = res.isCorrect;
                if (res.explanation) explanation = res.explanation;
                if (res.solution) bugLine = Number(res.solution);
            } else {
                isCorrect = currentChallenge.bugLine ? (selectedLine === currentChallenge.bugLine) : false;
            }
        } catch {
            isCorrect = currentChallenge.bugLine ? (selectedLine === currentChallenge.bugLine) : false;
        }

        setVerificationResult({ isCorrect, explanation, fix, bugLine });
        setIsSubmitted(true);
        setIsValidating(false);

        if (isCorrect) {
            const pts = currentChallenge.points || 250;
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
            setSelectedLine(null);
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
                    Loading {technology && technology !== 'all' ? technology : 'code'} bug challenges...
                </p>
            </div>
        );
    }

    const isCorrect = verificationResult ? verificationResult.isCorrect : (selectedLine === currentChallenge.bugLine);
    const targetBugLine = verificationResult?.bugLine || currentChallenge.bugLine;
    const techKey = String(currentChallenge.technology || currentChallenge.language || 'javascript').toLowerCase().trim();
    const techDisplay = currentChallenge.technologyName || (currentChallenge.language ? String(currentChallenge.language).toUpperCase() : 'Code');
    const fileLabel = getExtensionForTech(techKey, 'debug.code');
    const challengePoints = currentChallenge.points || 250;

    return (
        <GameLayout
            motionKey={currentChallenge.id || challengeIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Bug inspector workspace"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={challengeIdx + 1}
                    totalChallenges={challenges.length}
                    technologySlug={techKey}
                    technologyName={techDisplay}
                    difficulty={currentChallenge.difficulty || difficulty || 'All Levels'}
                    points={challengePoints}
                    statusBadge={
                        currentChallenge.category ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#F4C983]/20 text-[#8C5E00] dark:text-[#F4C983] text-xs font-semibold">
                                {currentChallenge.category}
                            </span>
                        ) : null
                    }
                    title={currentChallenge.title}
                    description={currentChallenge.description || 'Inspect each numbered line and select the line containing the defect.'}
                    progressLabel="Bug"
                    score={score}
                    hint={currentChallenge.hints}
                />
            }
        >
            <GameWorkspace
                fileName={fileLabel}
                techLabel={techDisplay}
                modeLabel="Click buggy line"
                headerIcon={Bug}
                footerSlot={
                    <GameActionButtons
                        helperText={
                            selectedLine
                                ? <>Selected: <code className="font-mono font-bold text-[#003224] dark:text-[#99D3BA]">Line {selectedLine}</code></>
                                : 'Click any line in the code editor to flag the bug'
                        }
                        showReset={!isSubmitted}
                        onReset={() => setSelectedLine(null)}
                        resetDisabled={!selectedLine || isValidating}
                        onPrimary={isSubmitted ? handleNext : handleSubmit}
                        primaryLabel={
                            isSubmitted
                                ? challengeIdx + 1 < challenges.length
                                    ? 'Next Challenge'
                                    : 'Finish Round'
                                : 'Submit Line'
                        }
                        primaryIcon={isSubmitted ? undefined : Bug}
                        primaryDisabled={!isSubmitted && (!selectedLine || isPaused || isValidating)}
                        primaryLoading={isValidating}
                        isNextState={isSubmitted}
                    />
                }
            >
                <div className="py-4 font-mono text-xs sm:text-sm leading-6 overflow-x-auto select-none">
                    <div className="min-w-fit">
                        {currentChallenge.code.map((line, idx) => {
                            const lineNum = idx + 1;
                            const isSelected = selectedLine === lineNum;
                            const isBugLine = isSubmitted && targetBugLine && lineNum === targetBugLine;
                            const isFalsePick = isSubmitted && isSelected && !isCorrect;

                            return (
                                <button
                                    key={lineNum}
                                    type="button"
                                    disabled={isSubmitted || isPaused || isValidating}
                                    onClick={() => handleLineClick(lineNum)}
                                    className={`w-full text-left flex items-center px-5 py-1.5 transition-colors cursor-pointer disabled:cursor-default ${
                                        isBugLine
                                            ? 'bg-[#65322C] border-l-2 border-[#FFB4AB]'
                                            : isFalsePick
                                            ? 'bg-[#65322C]/45 border-l-2 border-[#F4C983]'
                                            : isSelected
                                            ? 'bg-[#15503E] border-l-2 border-[#99D3BA]'
                                            : 'border-l-2 border-transparent hover:bg-[#15221D]'
                                    }`}
                                >
                                    <span
                                        className={`w-8 text-xs select-none tabular-nums shrink-0 ${
                                            isBugLine
                                                ? 'text-[#FFB4AB] font-bold'
                                                : isSelected
                                                ? 'text-[#99D3BA] font-bold'
                                                : 'text-[#7EB7A0]'
                                        }`}
                                    >
                                        {lineNum}
                                    </span>
                                    <pre className="whitespace-pre font-mono m-0 flex-1">
                                        {highlightCodeText(line, `ftb_${lineNum}`) || ' '}
                                    </pre>
                                    {isBugLine && (
                                        <span className="ml-3 px-2 py-0.5 rounded bg-[#BA1A1A] text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
                                            BUG HERE
                                        </span>
                                    )}
                                    {!isSubmitted && isSelected && (
                                        <span className="ml-3 px-2 py-0.5 rounded bg-[#0C1512] border border-[#99D3BA] text-[#99D3BA] text-[10px] font-bold uppercase tracking-wider shrink-0">
                                            SELECTED
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {isSubmitted && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status={isCorrect ? 'correct' : 'incorrect'}
                            title={
                                isCorrect
                                    ? `Target Locked! Correct Bug Found (+${challengePoints} pts)`
                                    : `Incorrect Line (Bug is on Line ${targetBugLine || 'specified'})`
                            }
                            message={verificationResult?.explanation || currentChallenge.explanation}
                            codeFix={verificationResult?.fix || currentChallenge.fix}
                            codeFixLabel="Recommended Fix"
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default FindTheBugEngine;
