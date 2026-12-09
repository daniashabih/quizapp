import React, { useState, useEffect } from 'react';
import { Cpu, CheckCircle2, XCircle, Sparkles, Loader2 } from 'lucide-react';
import gameService from '../../../services/gameService';
import gameAudio from '../../../utils/gameAudio';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

const FALLBACK_LOGIC_PROBLEMS = [
    {
        id: 'lb_1',
        title: 'Alternating Sequence Pattern',
        difficulty: 'Beginner',
        technology: 'programming-logic',
        technologyName: 'Programming Logic',
        description: 'Deduce the algorithmic rule and calculate the next integer.',
        prompt: 'Given sequence: 2, 4, 8, 10, 20, 22, 44, ___',
        tokens: ['2', '4', '8', '10', '20', '22', '44'],
        options: ['46', '88', '50', '48'],
        solution: '46',
        hint: 'Observe the alternating pattern of (+2) and (*2).',
        explanation: 'The pattern alternates: 2(+2)=4, 4(*2)=8, 8(+2)=10, 10(*2)=20, 20(+2)=22, 22(*2)=44, and finally 44(+2)=46.',
        points: 100
    },
    {
        id: 'lb_2',
        title: 'Boolean Logic Simplification',
        difficulty: 'Intermediate',
        technology: 'programming-logic',
        technologyName: 'Programming Logic',
        description: 'Evaluate the logical statement for inputs A=true, B=false, C=true.',
        prompt: 'Expression: (A && !B) || (B && C)',
        tokens: ['A = true', '&& !B', '||', 'B && C'],
        options: ['true', 'false', 'undefined', 'null'],
        solution: 'true',
        hint: '!B evaluates to true, so A && !B is true && true.',
        explanation: 'Left operand: (true && !false) = (true && true) = true. Since the left side of the OR operator is true, short-circuit evaluation yields true.',
        points: 200
    },
    {
        id: 'lb_3',
        title: 'Cyclic Array Shift Bounds',
        difficulty: 'Advanced',
        technology: 'dsa',
        technologyName: 'Data Structures & Algorithms',
        description: 'Predict the element at index 0 after 14 circular right-shifts on array of length 5.',
        prompt: 'Array: [10, 20, 30, 40, 50] shifted right by 14 positions. What is element at index 0?',
        tokens: ['[10, 20, 30, 40, 50]', 'shiftRight(14)', '14 % 5 = 4'],
        options: ['20', '30', '40', '50'],
        solution: '20',
        hint: '14 shifts modulo 5 equals 4 effective right-shifts (or 1 left-shift).',
        explanation: 'Shift count = 14 % 5 = 4 right shifts. The original array [10, 20, 30, 40, 50] shifted 4 places right becomes [20, 30, 40, 50, 10]. Index 0 is 20.',
        points: 300
    }
];

export const LogicBuilderEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [problems, setProblems] = useState(FALLBACK_LOGIC_PROBLEMS);
    const [problemIdx, setProblemIdx] = useState(0);
    const [selectedOption, setSelectedOption] = useState(null);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [verificationResult, setVerificationResult] = useState(null);
    const [isValidating, setIsValidating] = useState(false);
    const [score, setScore] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);
    const [loading, setLoading] = useState(true);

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
                const res = await gameService.getChallenges('logic-builder', {
                    technology: technology && technology !== 'all' ? technology : undefined,
                    difficulty: difficulty && difficulty !== 'All Levels' ? difficulty : undefined
                });

                if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
                    const parsed = res.data.map(item => ({
                        ...item,
                        prompt: item.prompt || item.description || item.content || 'Solve the logical condition.',
                        options: Array.isArray(item.options) && item.options.length > 0
                            ? item.options
                            : ['Choice A', 'Choice B', 'Choice C', 'Choice D'],
                        hint: item.hints || item.hint || 'Evaluate the operator precedence and branch condition.',
                        explanation: item.explanation || 'Logical rule deduced.'
                    }));

                    if (isMounted) {
                        setProblems(parsed);
                        setProblemIdx(0);
                        setSelectedOption(null);
                        setIsSubmitted(false);
                        setVerificationResult(null);
                    }
                } else {
                    const filtered = FALLBACK_LOGIC_PROBLEMS.filter(c => {
                        const techMatch = !technology || technology === 'all' || c.technology === technology.toLowerCase();
                        const diffMatch = !difficulty || difficulty === 'All Levels' || c.difficulty.toLowerCase() === difficulty.toLowerCase();
                        return techMatch && diffMatch;
                    });
                    if (isMounted) {
                        setProblems(filtered.length > 0 ? filtered : FALLBACK_LOGIC_PROBLEMS);
                        setProblemIdx(0);
                        setSelectedOption(null);
                        setIsSubmitted(false);
                        setVerificationResult(null);
                    }
                }
            } catch (err) {
                console.warn('[LogicBuilder] Using fallback challenges:', err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        loadChallenges();
        return () => { isMounted = false; };
    }, [technology, difficulty]);

    const problem = problems[problemIdx] || FALLBACK_LOGIC_PROBLEMS[0];

    const handleSelect = (opt) => {
        if (isSubmitted || isPaused || isValidating) return;
        setSelectedOption(opt);
        gameAudio.playMove();
    };

    const handleSubmit = async () => {
        if (!selectedOption || isSubmitted || isPaused || isValidating) return;

        setIsValidating(true);
        let isMatch = false;
        let explanation = problem.explanation;
        let expectedSolution = problem.solution || '';

        try {
            const res = await gameService.verifyChallenge('logic-builder', problem.id, selectedOption);
            if (res && typeof res.isCorrect === 'boolean') {
                isMatch = res.isCorrect;
                if (res.explanation) explanation = res.explanation;
                if (res.solution) expectedSolution = res.solution;
            } else if (problem.solution) {
                isMatch = String(selectedOption).trim().toLowerCase() === String(problem.solution).trim().toLowerCase();
            }
        } catch {
            isMatch = problem.solution ? (String(selectedOption).trim().toLowerCase() === String(problem.solution).trim().toLowerCase()) : false;
        }

        setVerificationResult({ isMatch, explanation, expectedSolution });
        setIsSubmitted(true);
        setIsValidating(false);

        if (isMatch) {
            const points = problem.points || (problem.difficulty === 'Advanced' ? 300 : problem.difficulty === 'Intermediate' ? 200 : 100);
            const newScore = score + points;
            setScore(newScore);
            setCorrectCount(prev => prev + 1);
            gameAudio.playSuccess();
            if (onScoreUpdate) onScoreUpdate(newScore);
        } else {
            gameAudio.playError();
        }
    };

    const handleNext = () => {
        if (problemIdx + 1 < problems.length) {
            setProblemIdx(prev => prev + 1);
            setSelectedOption(null);
            setIsSubmitted(false);
            setVerificationResult(null);
        } else {
            gameAudio.playGameOver();
            if (onGameOver) {
                const total = problems.length;
                const accuracy = total > 0 ? Math.min(100, Math.round((correctCount / total) * 100)) : 100;
                onGameOver({
                    score,
                    accuracy,
                    metadata: { problemsSolved: total, correctCount, technology }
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
                    Loading {technology && technology !== 'all' ? technology : 'logic'} reasoning problems...
                </p>
            </div>
        );
    }

    const isCorrect = verificationResult ? verificationResult.isMatch : (selectedOption === problem.solution);
    const techKey = String(problem.technology || problem.language || 'programming-logic').toLowerCase().trim();
    const techDisplay = problem.technologyName || (problem.language ? String(problem.language).toUpperCase() : 'Logic');
    const challengePoints = problem.points || (problem.difficulty === 'Advanced' ? 300 : problem.difficulty === 'Intermediate' ? 200 : 100);
    const visualTokens = Array.isArray(problem.tokens) && problem.tokens.length > 0
        ? problem.tokens
        : [problem.prompt];

    const choicesSlot = (
        <div className="px-5 py-4 bg-[#F8FAF6] dark:bg-[#141816] border-t border-[#C0C9C3] dark:border-[#404944] flex flex-col gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#404944] dark:text-[#C0C9C3]">
                Select Logic Result
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {problem.options.map((opt, idx) => {
                    const isSelected = selectedOption === opt;
                    const isAnswer = isSubmitted && isSelected && isCorrect;
                    const isWrongSelection = isSubmitted && isSelected && !isCorrect;

                    return (
                        <button
                            key={`${opt}_${idx}`}
                            type="button"
                            onClick={() => handleSelect(opt)}
                            disabled={isSubmitted || isPaused || isValidating}
                            className={`min-h-[44px] px-3 py-2 rounded-lg border font-mono text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 disabled:cursor-default ${
                                isAnswer
                                    ? 'bg-[#15503E] border-[#99D3BA] text-white'
                                    : isWrongSelection
                                    ? 'bg-[#FFDAD6] border-[#BA1A1A] text-[#93000A]'
                                    : isSelected
                                    ? 'bg-[#003224] border-[#003224] text-white dark:bg-[#99D3BA] dark:border-[#99D3BA] dark:text-[#003829]'
                                    : 'bg-white dark:bg-[#191C1B] border-[#C0C9C3] dark:border-[#404944] text-[#191C1B] dark:text-[#E1E3E0] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29]'
                            }`}
                        >
                            {isAnswer && <CheckCircle2 size={14} className="text-[#99D3BA] shrink-0" />}
                            {isWrongSelection && <XCircle size={14} className="text-[#BA1A1A] shrink-0" />}
                            <span className="truncate">{opt}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );

    return (
        <GameLayout
            motionKey={problem.id || problemIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Logic builder workspace"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={problemIdx + 1}
                    totalChallenges={problems.length}
                    technologySlug={techKey}
                    technologyName={techDisplay}
                    difficulty={problem.difficulty || difficulty || 'All Levels'}
                    points={challengePoints}
                    title={problem.title}
                    description={problem.description || 'Analyze the logic chain and select the evaluated output.'}
                    progressLabel="Problem"
                    score={score}
                    hint={problem.hint}
                />
            }
        >
            <GameWorkspace
                fileName="logic.eval"
                techLabel={techDisplay}
                modeLabel="Evaluate logic blocks"
                headerIcon={Cpu}
                controlsSlot={choicesSlot}
                footerSlot={
                    <GameActionButtons
                        helperText={
                            selectedOption
                                ? <>Selection: <code className="font-mono font-bold text-[#003224] dark:text-[#99D3BA]">{selectedOption}</code></>
                                : 'Pick a logic output block above'
                        }
                        showReset={!isSubmitted}
                        onReset={() => setSelectedOption(null)}
                        resetDisabled={!selectedOption || isValidating}
                        onPrimary={isSubmitted ? handleNext : handleSubmit}
                        primaryLabel={
                            isSubmitted
                                ? problemIdx + 1 < problems.length
                                    ? 'Next Problem'
                                    : 'Finish Round'
                                : 'Check Solution'
                        }
                        primaryIcon={isSubmitted ? undefined : Sparkles}
                        primaryDisabled={!isSubmitted && (!selectedOption || isPaused || isValidating)}
                        primaryLoading={isValidating}
                        isNextState={isSubmitted}
                    />
                }
            >
                <div className="p-5 flex flex-col gap-4">
                    <div className="p-4 rounded-xl bg-[#15221D] border border-[#15503E]">
                        <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#7EB7A0] block mb-1.5">
                            Logic Rule &amp; Condition
                        </span>
                        <p className="font-mono text-sm sm:text-base font-semibold text-[#E1E3E0] leading-relaxed">
                            {problem.prompt}
                        </p>
                    </div>

                    {/* Visual Logic Block Pipeline */}
                    <div className="flex flex-wrap items-center gap-2">
                        {visualTokens.map((tok, idx) => (
                            <React.Fragment key={idx}>
                                <div className="px-3 py-2 rounded-lg bg-[#15221D] border border-[#263C34] font-mono text-xs text-[#C2FDE4]">
                                    {tok}
                                </div>
                                <span className="text-[#7EB7A0] font-mono text-xs select-none">&rarr;</span>
                            </React.Fragment>
                        ))}
                        <div
                            className={`px-3.5 py-2 rounded-lg border font-mono text-xs font-bold transition-colors ${
                                isSubmitted
                                    ? isCorrect
                                        ? 'bg-[#15503E] border-[#99D3BA] text-[#99D3BA]'
                                        : 'bg-[#65322C] border-[#FFB4AB] text-[#FFDAD6]'
                                    : selectedOption
                                    ? 'bg-[#15503E] border-[#99D3BA] text-[#99D3BA]'
                                    : 'bg-[#0C1512] border-dashed border-[#99D3BA] text-[#7EB7A0]'
                            }`}
                        >
                            {selectedOption || 'Result ?'}
                        </div>
                    </div>
                </div>

                {isSubmitted && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status={isCorrect ? 'correct' : 'incorrect'}
                            title={
                                isCorrect
                                    ? `Logic Solved! (+${challengePoints} pts)`
                                    : `Incorrect (Expected: ${verificationResult?.expectedSolution || problem.solution || 'Specified solution'})`
                            }
                            message={verificationResult?.explanation || problem.explanation}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default LogicBuilderEngine;
