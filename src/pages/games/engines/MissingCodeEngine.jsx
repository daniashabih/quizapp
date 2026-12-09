import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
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

const FALLBACK_MISSING_CODE_CHALLENGES = [
    {
        id: 'mc_1',
        title: 'Promise All Settlement',
        language: 'javascript',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Beginner',
        description: 'Fill in the missing keyword to wait for all asynchronous operations.',
        codeBefore: `async function loadDashboard() {\n    const results = await Promise.`,
        blank: 'all',
        codeAfter: `([\n        fetchUsers(),\n        fetchStats()\n    ]);\n    return results;\n}`,
        options: ['all', 'race', 'resolve', 'any'],
        hints: 'Choose the Promise combinator that resolves only after every promise in the iterable succeeds.',
        explanation: '`Promise.all` accepts an iterable of promises and fulfills only when all of the input promises have fulfilled.',
        points: 100
    },
    {
        id: 'mc_2',
        title: 'Python List Comprehension Filtering',
        language: 'python',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Beginner',
        description: 'Supply the missing conditional keyword in this list comprehension.',
        codeBefore: `numbers = [1, 2, 3, 4, 5, 6]\nevens = [n for n in numbers `,
        blank: 'if',
        codeAfter: ` n % 2 == 0]\nprint(evens)`,
        options: ['if', 'where', 'filter', 'when'],
        hints: 'Python comprehensions place the filtering keyword at the end of the expression.',
        explanation: 'In Python, the `if` keyword filters items in a list comprehension: `[expr for item in iterable if condition]`.',
        points: 100
    },
    {
        id: 'mc_3',
        title: 'SQL Aggregate Group Filtering',
        language: 'sql',
        technology: 'sql',
        technologyName: 'SQL',
        difficulty: 'Intermediate',
        description: 'Which SQL clause filters aggregated group results?',
        codeBefore: `SELECT department, COUNT(*)\nFROM employees\nGROUP BY department\n`,
        blank: 'HAVING',
        codeAfter: ` COUNT(*) >= 5;`,
        options: ['HAVING', 'WHERE', 'LIMIT', 'FILTER'],
        hints: 'This clause runs after GROUP BY so it can evaluate aggregate functions like COUNT(*).',
        explanation: '`HAVING` filters rows AFTER aggregation has occurred, whereas `WHERE` filters rows BEFORE aggregation.',
        points: 200
    },
    {
        id: 'mc_4',
        title: 'React Stateful Counter Hook',
        language: 'javascript',
        technology: 'react',
        technologyName: 'React.js',
        difficulty: 'Beginner',
        description: 'Import the React hook used to store local component state.',
        codeBefore: `import React, { `,
        blank: 'useState',
        codeAfter: ` } from 'react';\n\nfunction Counter() {\n    const [count, setCount] = useState(0);\n    return <button onClick={() => setCount(c => c + 1)}>{count}</button>;\n}`,
        options: ['useState', 'useEffect', 'useMemo', 'useReducer'],
        hints: 'This hook returns a `[value, setValue]` tuple.',
        explanation: '`useState` is the core React hook that declares local state variables that persist across re-renders.',
        points: 100
    },
    {
        id: 'mc_5',
        title: 'JavaScript WeakMap Garbage Collection',
        language: 'javascript',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Advanced',
        description: 'Select the collection type that holds weak references to object keys.',
        codeBefore: `const metadataCache = new `,
        blank: 'WeakMap',
        codeAfter: `();\nfunction attachMeta(node, info) {\n    metadataCache.set(node, info);\n}`,
        options: ['WeakMap', 'Map', 'WeakSet', 'Object'],
        hints: 'Allows key-value associations without preventing garbage collection of DOM nodes or objects.',
        explanation: '`WeakMap` holds weak references to its object keys, allowing unused keys to be garbage-collected automatically.',
        points: 300
    }
];

const BLANK_SENTINEL = '\u0000__HANGBUG_BLANK__\u0000';

export const MissingCodeEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [challenges, setChallenges] = useState(FALLBACK_MISSING_CODE_CHALLENGES);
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
                const res = await gameService.getChallenges('missing-code', {
                    technology: technology && technology !== 'all' ? technology : undefined,
                    difficulty: difficulty && difficulty !== 'All Levels' ? difficulty : undefined
                });

                if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
                    const parsed = res.data.map(item => {
                        let parsedContent = {};
                        if (typeof item.content === 'string') {
                            try {
                                parsedContent = JSON.parse(item.content);
                            } catch {
                                parsedContent = {};
                            }
                        } else if (item.content && typeof item.content === 'object') {
                            parsedContent = item.content;
                        }

                        let codeBefore = item.codeBefore || parsedContent.codeBefore || '';
                        let codeAfter = item.codeAfter || parsedContent.codeAfter || '';
                        const rawCode =
                            item.code ||
                            parsedContent.code ||
                            (typeof item.content === 'string' && !item.content.trim().startsWith('{') ? item.content : '');

                        if (!codeBefore && !codeAfter && rawCode) {
                            const blankMatch = rawCode.match(/_{3,}/);
                            if (blankMatch && typeof blankMatch.index === 'number') {
                                codeBefore = rawCode.slice(0, blankMatch.index);
                                codeAfter = rawCode.slice(blankMatch.index + blankMatch[0].length);
                            } else {
                                codeBefore = rawCode;
                            }
                        }

                        const parsedOptions = Array.isArray(item.options) && item.options.length > 0
                            ? item.options
                            : (Array.isArray(parsedContent.options) && parsedContent.options.length > 0
                                ? parsedContent.options
                                : ['token_a', 'token_b', 'token_c', 'token_d']);

                        return {
                            ...item,
                            codeBefore,
                            codeAfter,
                            blank: item.blank || parsedContent.blank || parsedContent.blankToken || item.solution || '',
                            options: parsedOptions,
                            hints: item.hints || parsedContent.hints || '',
                            explanation: item.explanation || parsedContent.explanation || 'Supplying the proper keyword restores syntax and semantic meaning.'
                        };
                    });

                    if (isMounted) {
                        setChallenges(parsed);
                        setChallengeIdx(0);
                        setSelectedOption(null);
                        setIsSubmitted(false);
                        setVerificationResult(null);
                    }
                } else {
                    const filtered = FALLBACK_MISSING_CODE_CHALLENGES.filter(c => {
                        const techMatch = !technology || technology === 'all' || c.technology === technology.toLowerCase();
                        const diffMatch = !difficulty || difficulty === 'All Levels' || c.difficulty.toLowerCase() === difficulty.toLowerCase();
                        return techMatch && diffMatch;
                    });
                    if (isMounted) {
                        setChallenges(filtered.length > 0 ? filtered : FALLBACK_MISSING_CODE_CHALLENGES);
                        setChallengeIdx(0);
                        setSelectedOption(null);
                        setIsSubmitted(false);
                        setVerificationResult(null);
                    }
                }
            } catch (err) {
                console.warn('[MissingCode] Using fallback challenges:', err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        loadChallenges();
        return () => { isMounted = false; };
    }, [technology, difficulty]);

    const challenge = challenges[challengeIdx] || FALLBACK_MISSING_CODE_CHALLENGES[0];

    const handleSelect = (opt) => {
        if (isSubmitted || isPaused || isValidating) return;
        setSelectedOption(opt);
        gameAudio.playMove();
    };

    const handleResetSelection = () => {
        if (isSubmitted || isValidating) return;
        setSelectedOption(null);
    };

    const handleSubmit = async () => {
        if (!selectedOption || isSubmitted || isPaused || isValidating) return;

        setIsValidating(true);
        let isMatch = false;
        let explanation = challenge.explanation;

        try {
            const res = await gameService.verifyChallenge('missing-code', challenge.id, selectedOption);
            if (res && typeof res.isCorrect === 'boolean') {
                isMatch = res.isCorrect;
                if (res.explanation) explanation = res.explanation;
            } else if (challenge.blank) {
                isMatch = String(selectedOption).trim() === String(challenge.blank).trim();
            }
        } catch {
            isMatch = challenge.blank ? (String(selectedOption).trim() === String(challenge.blank).trim()) : false;
        }

        setVerificationResult({ isMatch, explanation });
        setIsSubmitted(true);
        setIsValidating(false);

        if (isMatch) {
            const pts = challenge.points || 100;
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
                    Loading {technology && technology !== 'all' ? technology : 'coding'} syntax gaps...
                </p>
                <p className="text-xs text-[#404944] dark:text-[#C0C9C3] mt-1">Preparing missing token workspace</p>
            </div>
        );
    }

    const isCorrect = verificationResult ? verificationResult.isMatch : (selectedOption === challenge.blank);
    const techKey = String(challenge.technology || challenge.language || 'javascript').toLowerCase().trim();
    const techDisplay = challenge.technologyName || (challenge.language ? String(challenge.language).toUpperCase() : 'Code');
    const fileLabel = getExtensionForTech(techKey, 'snippet.code');
    const challengePoints = challenge.points || 100;
    const combinedLines = `${challenge.codeBefore || ''}${BLANK_SENTINEL}${challenge.codeAfter || ''}`.split('\n');

    const renderBlankSlot = () => (
        <span
            className={`inline-flex items-center justify-center min-w-[60px] px-2.5 py-0.5 mx-1 rounded-sm border font-mono text-xs sm:text-sm font-semibold transition-all duration-150 ${
                isSubmitted
                    ? isCorrect
                        ? 'bg-[#15503E] border-[#99D3BA] text-[#99D3BA]'
                        : 'bg-[#93000A]/40 border-[#FFB4AB] text-[#FFDAD6]'
                    : selectedOption
                    ? 'bg-[#0C1512] border-[#99D3BA] text-[#99D3BA]'
                    : 'bg-[#0C1512] border-[#99D3BA] border-dashed text-[#7EB7A0]'
            }`}
        >
            {selectedOption || '____'}
        </span>
    );

    const tokenSelectorSlot = (
        <div className="px-5 py-4 bg-[#F8FAF6] dark:bg-[#141816] border-t border-[#C0C9C3] dark:border-[#404944] flex flex-col gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#404944] dark:text-[#C0C9C3]">
                Select Missing Keyword or Token
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {challenge.options.map((opt, idx) => {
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
            motionKey={challenge.id || challengeIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Code editor"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={challengeIdx + 1}
                    totalChallenges={challenges.length}
                    technologySlug={techKey}
                    technologyName={techDisplay}
                    difficulty={challenge.difficulty || difficulty || 'All Levels'}
                    points={challengePoints}
                    title={challenge.title}
                    description={challenge.description || 'Fill in the missing token to complete working code.'}
                    score={score}
                    hint={challenge.hints}
                />
            }
        >
            <GameWorkspace
                fileName={fileLabel}
                techLabel={techDisplay}
                modeLabel="Select missing token"
                controlsSlot={tokenSelectorSlot}
                footerSlot={
                    <GameActionButtons
                        helperText={
                            selectedOption ? (
                                <>
                                    Selected:{' '}
                                    <code className="font-mono font-bold text-[#003224] dark:text-[#99D3BA]">
                                        {selectedOption}
                                    </code>
                                </>
                            ) : (
                                'Pick a token above to fill the blank'
                            )
                        }
                        showReset={!isSubmitted}
                        onReset={handleResetSelection}
                        resetDisabled={!selectedOption || isValidating}
                        onPrimary={isSubmitted ? handleNext : handleSubmit}
                        primaryLabel={
                            isSubmitted
                                ? challengeIdx + 1 < challenges.length
                                    ? 'Next Challenge'
                                    : 'Finish Round'
                                : 'Check Answer'
                        }
                        primaryDisabled={!isSubmitted && (!selectedOption || isPaused || isValidating)}
                        primaryLoading={isValidating}
                        isNextState={isSubmitted}
                    />
                }
            >
                <div className="py-5 font-mono text-xs sm:text-sm leading-6 overflow-x-auto">
                    <div className="min-w-fit">
                        {combinedLines.map((line, lineIdx) => {
                            const hasBlank = line.includes(BLANK_SENTINEL);
                            const segments = hasBlank ? line.split(BLANK_SENTINEL) : [line];

                            return (
                                <div
                                    key={lineIdx}
                                    className={`flex items-center px-5 ${
                                        hasBlank ? 'py-2 my-1 bg-[#15503E]' : 'py-0.5'
                                    }`}
                                >
                                    <span
                                        className={`w-8 text-xs select-none tabular-nums shrink-0 ${
                                            hasBlank ? 'text-[#99D3BA] font-bold' : 'text-[#7EB7A0]'
                                        }`}
                                    >
                                        {lineIdx + 1}
                                    </span>
                                    <pre className="whitespace-pre font-mono m-0 flex-1">
                                        {hasBlank ? (
                                            <>
                                                {highlightCodeText(segments[0], `l${lineIdx}_a`)}
                                                {renderBlankSlot()}
                                                {highlightCodeText(segments.slice(1).join(''), `l${lineIdx}_b`)}
                                            </>
                                        ) : (
                                            highlightCodeText(line, `l${lineIdx}`) || ' '
                                        )}
                                    </pre>
                                </div>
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
                                    ? `Correct! Syntax restored. +${challengePoints} pts earned.`
                                    : `Incorrect Token (Expected: ${challenge.blank || 'Specified keyword'})`
                            }
                            message={verificationResult?.explanation || challenge.explanation}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default MissingCodeEngine;
