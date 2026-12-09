import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    Trophy,
    Flame,
    Code2,
    Loader2,
    Keyboard,
    BookOpen
} from 'lucide-react';
import gameService from '../../../services/gameService';
import gameAudio from '../../../utils/gameAudio';
import { highlightCodeText } from '../utils/codeHighlighter';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

function normalizeCodeAnswer(val) {
    return String(val || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/\s*([+\-*/=<>(),;:])\s*/g, '$1');
}

function isWorkbookChallenge(challenge) {
    if (!challenge) return false;
    if (typeof challenge.order === 'number' && challenge.order >= 106) return true;
    const match = String(challenge.id || '').match(/(\d+)$/);
    return match ? Number(match[1]) >= 106 : false;
}

export const CompleteTheCodeEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology = 'csharp',
    difficulty = 'All Levels',
    sidebarExtras = null
}) => {
    const [allChallenges, setAllChallenges] = useState([]);
    const [trackFilter, setTrackFilter] = useState('all'); // 'all' | 'workbook'
    const [currentIdx, setCurrentIdx] = useState(0);
    const [selectedDifficulty, setSelectedDifficulty] = useState(difficulty || 'All Levels');
    const [userCodeInput, setUserCodeInput] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isValidating, setIsValidating] = useState(false);

    // Scoring & Statistics
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [maxStreak, setMaxStreak] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);
    const [incorrectCount, setIncorrectCount] = useState(0);
    const [showResultScreen, setShowResultScreen] = useState(false);
    const [earnedStreakBonus, setEarnedStreakBonus] = useState(0);

    const inputRef = useRef(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    useEffect(() => {
        setSelectedDifficulty(difficulty || 'All Levels');
    }, [difficulty]);

    const resetQuestionState = useCallback(() => {
        setUserCodeInput('');
        setIsSubmitted(false);
        setFeedback(null);
    }, []);

    // Load challenges from backend or fallback
    const loadChallenges = useCallback(async () => {
        setLoading(true);
        try {
            const techParam = technology && technology !== 'all' ? technology : 'csharp';
            const res = await gameService.getChallenges('complete-the-code', {
                technology: techParam,
                difficulty: selectedDifficulty !== 'All Levels' ? selectedDifficulty : undefined
            });

            if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
                if (isMountedRef.current) {
                    setAllChallenges(res.data);
                    setCurrentIdx(0);
                    resetQuestionState();
                }
            } else {
                const fallbackRes = await gameService.getChallenges('missing-code', {
                    technology: techParam,
                    difficulty: selectedDifficulty !== 'All Levels' ? selectedDifficulty : undefined
                });
                if (fallbackRes && fallbackRes.success && Array.isArray(fallbackRes.data) && fallbackRes.data.length > 0) {
                    if (isMountedRef.current) {
                        setAllChallenges(fallbackRes.data);
                        setCurrentIdx(0);
                        resetQuestionState();
                    }
                }
            }
        } catch (err) {
            console.warn('[CompleteTheCodeEngine] loadChallenges failed:', err);
        } finally {
            if (isMountedRef.current) {
                setLoading(false);
            }
        }
    }, [selectedDifficulty, technology, resetQuestionState]);

    useEffect(() => {
        isMountedRef.current = true;
        loadChallenges();
        return () => {
            isMountedRef.current = false;
        };
    }, [loadChallenges]);

    const workbookCount = useMemo(
        () => allChallenges.filter(isWorkbookChallenge).length,
        [allChallenges]
    );

    const challenges = useMemo(() => {
        if (trackFilter === 'workbook') {
            const filtered = allChallenges.filter(isWorkbookChallenge);
            return filtered.length > 0 ? filtered : allChallenges;
        }
        return allChallenges;
    }, [allChallenges, trackFilter]);

    useEffect(() => {
        async function checkProgress() {
            try {
                const saved = await gameService.getProgress('complete-the-code');
                if (saved && typeof saved.currentIdx === 'number' && saved.currentIdx > 0) {
                    setCurrentIdx(saved.currentIdx);
                    if (typeof saved.score === 'number') setScore(saved.score);
                    if (typeof saved.correctCount === 'number') setCorrectCount(saved.correctCount);
                    if (typeof saved.incorrectCount === 'number') setIncorrectCount(saved.incorrectCount);
                }
            } catch {
                // Ignore
            }
        }
        checkProgress();
    }, []);

    useEffect(() => {
        if (challenges.length > 0 && currentIdx >= challenges.length) {
            setCurrentIdx(0);
            resetQuestionState();
        }
    }, [challenges.length, currentIdx, resetQuestionState]);

    const currentChallenge = challenges[currentIdx] || null;

    useEffect(() => {
        if (!loading && !isPaused && !isSubmitted && !showResultScreen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [loading, isPaused, currentIdx, isSubmitted, showResultScreen, trackFilter]);

    const handleSubmit = useCallback(async () => {
        const finalSubmission = userCodeInput.trim();
        if (!finalSubmission || isSubmitted || isPaused || isValidating || !currentChallenge) return;

        setIsValidating(true);
        let isCorrect = false;
        let explanation = currentChallenge.explanation || '';
        let solution = currentChallenge.solution || currentChallenge.blank || '';

        try {
            const res = await gameService.verifyChallenge('complete-the-code', currentChallenge.id, finalSubmission);
            if (res && typeof res.isCorrect === 'boolean') {
                isCorrect = res.isCorrect;
                if (res.explanation) explanation = res.explanation;
                if (res.solution) solution = res.solution;
            } else {
                isCorrect = normalizeCodeAnswer(finalSubmission) === normalizeCodeAnswer(solution);
            }
        } catch {
            isCorrect = normalizeCodeAnswer(finalSubmission) === normalizeCodeAnswer(solution);
        }

        const questionPoints = currentChallenge.points || (
            currentChallenge.difficulty === 'Advanced' ? 200 :
            currentChallenge.difficulty === 'Intermediate' ? 150 : 100
        );
        let addedPoints = 0;
        let newStreak = streak;
        let streakBonus = 0;

        if (isCorrect) {
            newStreak = streak + 1;
            setStreak(newStreak);
            if (newStreak > maxStreak) setMaxStreak(newStreak);
            setCorrectCount(prev => prev + 1);

            if (newStreak >= 3) {
                streakBonus = Math.min(newStreak * 15, 100);
                setEarnedStreakBonus(prev => prev + streakBonus);
            }

            addedPoints = questionPoints + streakBonus;
            const updatedScore = score + addedPoints;
            setScore(updatedScore);
            gameAudio.playSuccess();
            if (onScoreUpdate) onScoreUpdate(updatedScore);
        } else {
            setStreak(0);
            setIncorrectCount(prev => prev + 1);
            gameAudio.playError();
        }

        setFeedback({
            isCorrect,
            solution,
            explanation,
            addedPoints,
            streakBonus
        });
        setIsSubmitted(true);
        setIsValidating(false);

        gameService.saveProgress('complete-the-code', {
            currentIdx: currentIdx + 1,
            score: score + addedPoints,
            correctCount: correctCount + (isCorrect ? 1 : 0),
            incorrectCount: incorrectCount + (isCorrect ? 0 : 1),
            difficulty: selectedDifficulty
        }).catch(() => null);
    }, [
        userCodeInput, isSubmitted, isPaused, isValidating,
        currentChallenge, streak, maxStreak, score, onScoreUpdate, currentIdx,
        correctCount, incorrectCount, selectedDifficulty
    ]);

    const finishGame = useCallback(() => {
        setShowResultScreen(true);
        gameService.clearProgress('complete-the-code').catch(() => null);

        const total = challenges.length;
        const accuracy = total > 0 ? Math.min(100, Math.round((correctCount / total) * 100)) : 100;

        if (onGameOver) {
            onGameOver({
                score,
                accuracy,
                difficulty: selectedDifficulty,
                technology: 'csharp',
                metadata: {
                    totalQuestions: total,
                    correctAnswers: correctCount,
                    incorrectAnswers: incorrectCount,
                    maxStreak,
                    streakBonus: earnedStreakBonus
                }
            });
        }
    }, [challenges.length, correctCount, onGameOver, score, selectedDifficulty, incorrectCount, maxStreak, earnedStreakBonus]);

    const handleNext = useCallback(() => {
        if (currentIdx + 1 < challenges.length) {
            setCurrentIdx(prev => prev + 1);
            resetQuestionState();
        } else {
            finishGame();
        }
    }, [currentIdx, challenges.length, resetQuestionState, finishGame]);

    const handlePrev = useCallback(() => {
        if (currentIdx > 0) {
            setCurrentIdx(prev => prev - 1);
            resetQuestionState();
        }
    }, [currentIdx, resetQuestionState]);

    const handleTrackChange = (nextTrack) => {
        if (nextTrack === trackFilter) return;
        setTrackFilter(nextTrack);
        setCurrentIdx(0);
        resetQuestionState();
    };

    const handleRestart = () => {
        gameService.clearProgress('complete-the-code').catch(() => null);
        setCurrentIdx(0);
        setScore(0);
        setStreak(0);
        setMaxStreak(0);
        setCorrectCount(0);
        setIncorrectCount(0);
        setEarnedStreakBonus(0);
        setShowResultScreen(false);
        resetQuestionState();
        if (onScoreUpdate) onScoreUpdate(0);
    };

    useEffect(() => {
        const onKeyDown = (e) => {
            if (isPaused || loading || showResultScreen || !currentChallenge) return;
            if (e.key === 'Enter' && isSubmitted) {
                const tag = e.target?.tagName?.toLowerCase();
                if (tag === 'select' || tag === 'button') return;
                e.preventDefault();
                handleNext();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isPaused, loading, showResultScreen, currentChallenge, isSubmitted, handleNext]);

    const parsedCode = useMemo(() => {
        if (!currentChallenge) return { before: '', after: '', blank: '' };

        let before = currentChallenge.codeBefore || '';
        let after = currentChallenge.codeAfter || '';
        const content = currentChallenge.content || '';
        const blank = currentChallenge.blank || currentChallenge.solution || '';

        if (!before && !after && content.includes('_____')) {
            const parts = content.split('_____');
            before = parts[0] || '';
            after = parts.slice(1).join('_____') || '';
        } else if (!before && !after && blank && content.includes(blank)) {
            const idx = content.indexOf(blank);
            before = content.slice(0, idx);
            after = content.slice(idx + blank.length);
        }

        return { before, after, blank };
    }, [currentChallenge]);

    const codeLines = useMemo(() => {
        const beforeLines = (parsedCode.before || '').split('\n');
        const afterLines = (parsedCode.after || '').split('\n');
        const result = [];

        for (let i = 0; i < beforeLines.length - 1; i++) {
            result.push({ lineNum: result.length + 1, text: beforeLines[i], hasBlank: false });
        }

        result.push({
            lineNum: result.length + 1,
            beforeText: beforeLines[beforeLines.length - 1] || '',
            afterText: afterLines[0] || '',
            hasBlank: true
        });

        for (let j = 1; j < afterLines.length; j++) {
            result.push({ lineNum: result.length + 1, text: afterLines[j], hasBlank: false });
        }

        return result;
    }, [parsedCode]);

    const trimmedInput = userCodeInput.trim();
    const blankChWidth = Math.min(Math.max(userCodeInput.length + 2, 7), 28);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-14 bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] rounded-2xl shadow-sm w-full">
                <div className="w-12 h-12 rounded-xl bg-[#D0E8DC] dark:bg-[#15503E] flex items-center justify-center mb-3">
                    <Loader2 size={24} className="animate-spin text-[#003224] dark:text-[#99D3BA]" />
                </div>
                <p className="text-sm font-bold text-[#191C1B] dark:text-[#E1E3E0]">
                    Preparing C# Interactive Studio...
                </p>
                <p className="text-xs text-[#404944] dark:text-[#C0C9C3] mt-1">
                    Loading code-completion challenges and syntax checks
                </p>
            </div>
        );
    }

    if (!currentChallenge || challenges.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-10 bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] rounded-2xl max-w-2xl mx-auto w-full text-center shadow-sm">
                <Code2 size={40} className="text-[#003224] dark:text-[#99D3BA] mb-3" />
                <h3 className="text-base font-bold text-[#191C1B] dark:text-[#E1E3E0] mb-1">No Challenges Found</h3>
                <p className="text-xs text-[#404944] dark:text-[#C0C9C3] mb-5">
                    We could not find C# challenges matching level &ldquo;{selectedDifficulty}&rdquo;.
                </p>
                <button
                    type="button"
                    onClick={() => { setSelectedDifficulty('All Levels'); setTrackFilter('all'); loadChallenges(); }}
                    className="px-4 py-2 rounded-xl bg-[#003224] dark:bg-[#99D3BA] text-white dark:text-[#003829] font-bold text-xs transition-colors cursor-pointer"
                >
                    Reset Filters
                </button>
            </div>
        );
    }

    if (showResultScreen) {
        const total = challenges.length;
        const percentage = total > 0 ? Math.min(100, Math.round((correctCount / total) * 100)) : 100;
        const isMaster = percentage >= 80;

        return (
            <div className="flex flex-col gap-6 p-6 sm:p-8 bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] rounded-2xl shadow-lg max-w-2xl mx-auto w-full text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#0C4A38] text-[#99D3BA] border border-[#15503E] flex items-center justify-center mx-auto">
                    <Trophy size={32} />
                </div>

                <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#D0E8DC] dark:bg-[#364B42] text-[#152B22] dark:text-[#D0E8DC] inline-block mb-2">
                        Session Completed
                    </span>
                    <h2 className="text-2xl font-display font-bold text-[#191C1B] dark:text-[#E1E3E0]">
                        C# Complete the Code
                    </h2>
                    <p className="text-xs text-[#404944] dark:text-[#C0C9C3] mt-1">
                        {isMaster
                            ? 'Masterful work! Your C# syntax skills are rock solid.'
                            : 'Good effort! Review the code explanations to sharpen your accuracy.'}
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                        <span className="text-[10px] uppercase font-bold text-[#404944] dark:text-[#C0C9C3] block mb-1">Total Score</span>
                        <span className="text-xl font-mono font-black text-[#003224] dark:text-[#99D3BA]">{score}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                        <span className="text-[10px] uppercase font-bold text-[#404944] dark:text-[#C0C9C3] block mb-1">Accuracy</span>
                        <span className="text-xl font-mono font-black text-[#191C1B] dark:text-[#E1E3E0]">{percentage}%</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                        <span className="text-[10px] uppercase font-bold text-[#404944] dark:text-[#C0C9C3] block mb-1">Solved</span>
                        <span className="text-xl font-mono font-black text-[#003224] dark:text-[#99D3BA]">{correctCount} / {total}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                        <span className="text-[10px] uppercase font-bold text-[#404944] dark:text-[#C0C9C3] block mb-1">Best Streak</span>
                        <span className="text-xl font-mono font-black text-[#8C5E00] dark:text-[#F4C983] inline-flex items-center gap-1 justify-center">
                            {maxStreak} <Flame size={16} />
                        </span>
                    </div>
                </div>

                {earnedStreakBonus > 0 && (
                    <div className="p-3 rounded-xl bg-[#F4C983]/15 border border-[#F4C983]/40 text-xs font-semibold text-[#8C5E00] dark:text-[#F4C983] flex items-center justify-center gap-2">
                        <Flame size={16} /> Earned +{earnedStreakBonus} points in consecutive streak bonuses!
                    </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                    <button
                        type="button"
                        onClick={handleRestart}
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#003224] hover:bg-[#0C4A38] text-white dark:bg-[#99D3BA] dark:text-[#003829] font-bold text-xs transition-colors cursor-pointer"
                    >
                        <RotateCcw size={15} /> Play Again
                    </button>
                    <Link
                        to="/games?tech=csharp"
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] text-[#191C1B] dark:text-[#E1E3E0] font-bold text-xs transition-colors"
                    >
                        Back to C# Games
                    </Link>
                </div>
            </div>
        );
    }

    const challengePoints = currentChallenge.points || (
        currentChallenge.difficulty === 'Advanced' ? 200 :
        currentChallenge.difficulty === 'Intermediate' ? 150 : 100
    );
    const isWorkbook = isWorkbookChallenge(currentChallenge);

    const extraControls = (
        <div className="flex flex-wrap items-center justify-between gap-2">
            {workbookCount > 0 ? (
                <div
                    role="tablist"
                    aria-label="Challenge sets"
                    className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EDEEEB] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]"
                >
                    <button
                        role="tab"
                        type="button"
                        aria-selected={trackFilter === 'all'}
                        onClick={() => handleTrackChange('all')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                            trackFilter === 'all'
                                ? 'bg-white dark:bg-[#282B29] text-[#191C1B] dark:text-[#E1E3E0] shadow-xs'
                                : 'text-[#404944] dark:text-[#C0C9C3] hover:text-[#191C1B]'
                        }`}
                    >
                        All ({allChallenges.length})
                    </button>
                    <button
                        role="tab"
                        type="button"
                        aria-selected={trackFilter === 'workbook'}
                        onClick={() => handleTrackChange('workbook')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                            trackFilter === 'workbook'
                                ? 'bg-white dark:bg-[#282B29] text-[#191C1B] dark:text-[#E1E3E0] shadow-xs'
                                : 'text-[#404944] dark:text-[#C0C9C3] hover:text-[#191C1B]'
                        }`}
                    >
                        Workbook ({workbookCount})
                    </button>
                </div>
            ) : (
                <span className="text-xs font-semibold text-[#404944] dark:text-[#C0C9C3]">
                    Solved: <strong className="text-[#003224] dark:text-[#99D3BA] font-mono">{correctCount}</strong>
                </span>
            )}

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={currentIdx === 0}
                    aria-label="Previous challenge"
                    className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] text-[#404944] dark:text-[#C0C9C3] hover:text-[#191C1B] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                    <ChevronLeft size={15} />
                </button>
                <span className="font-mono text-xs text-[#404944] dark:text-[#C0C9C3] tabular-nums px-1">
                    {currentIdx + 1} / {challenges.length}
                </span>
                <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next challenge"
                    className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] text-[#404944] dark:text-[#C0C9C3] hover:text-[#191C1B] cursor-pointer"
                >
                    <ChevronRight size={15} />
                </button>
            </div>
        </div>
    );

    const statusBadge = (
        <>
            {currentChallenge.topic && (
                <span className="text-xs text-[#404944] dark:text-[#C0C9C3]">
                    {currentChallenge.topic}
                </span>
            )}
            {isWorkbook && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F4C983]/25 text-[#8C5E00] dark:text-[#F4C983] text-[11px] font-bold">
                    <BookOpen size={11} aria-hidden="true" /> Workbook
                </span>
            )}
        </>
    );

    return (
        <GameLayout
            motionKey={currentChallenge.id || currentIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Code editor"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={currentIdx + 1}
                    totalChallenges={challenges.length}
                    technologySlug="csharp"
                    technologyName="C#"
                    difficulty={currentChallenge.difficulty || 'Beginner'}
                    points={challengePoints}
                    streak={streak}
                    statusBadge={statusBadge}
                    title={currentChallenge.title}
                    description={currentChallenge.description}
                    extraControls={extraControls}
                    score={score}
                    hint={currentChallenge.hints}
                />
            }
        >
            <GameWorkspace
                fileName="Program.cs"
                techLabel="C# .NET"
                modeLabel="Type directly in blank"
                headerExtra={<Keyboard size={13} className="text-[#99D3BA]" aria-hidden="true" />}
                onBodyClick={() => {
                    if (!isSubmitted && !isPaused && inputRef.current) {
                        inputRef.current.focus();
                    }
                }}
                bodyClassName="cursor-text"
                footerSlot={
                    <div onClick={(e) => e.stopPropagation()} className="cursor-default">
                        <GameActionButtons
                            helperText={
                                <span className="inline-flex items-center gap-1.5">
                                    Press{' '}
                                    <kbd className="px-2 py-0.5 rounded-sm bg-[#EDEEEB] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] font-mono text-xs text-[#191C1B] dark:text-[#E1E3E0]">
                                        Enter
                                    </kbd>{' '}
                                    to {isSubmitted ? 'continue' : 'submit'}
                                </span>
                            }
                            onReset={() => {
                                resetQuestionState();
                                setTimeout(() => inputRef.current?.focus(), 0);
                            }}
                            resetLabel="Reset Code"
                            resetDisabled={!userCodeInput && !isSubmitted}
                            onPrimary={isSubmitted ? handleNext : handleSubmit}
                            primaryLabel={
                                isSubmitted
                                    ? currentIdx + 1 < challenges.length
                                        ? 'Next Challenge'
                                        : 'View Results'
                                    : 'Check Answer'
                            }
                            primaryDisabled={!isSubmitted && (!trimmedInput || isValidating || isPaused)}
                            primaryLoading={isValidating}
                            isNextState={isSubmitted}
                        />
                    </div>
                }
            >
                <div className="py-5 font-mono text-xs sm:text-sm leading-6 overflow-x-auto">
                    <div className="min-w-fit">
                        {codeLines.map((line) => (
                            <div
                                key={line.lineNum}
                                className={`flex items-baseline px-5 ${
                                    line.hasBlank ? 'py-2 my-1 bg-[#15503E]' : 'py-0.5'
                                }`}
                            >
                                <span
                                    className={`w-8 text-xs select-none tabular-nums shrink-0 ${
                                        line.hasBlank ? 'text-[#99D3BA] font-bold' : 'text-[#7EB7A0]'
                                    }`}
                                >
                                    {line.lineNum}
                                </span>
                                <pre className="whitespace-pre font-mono m-0 flex-1">
                                    {line.hasBlank ? (
                                        <>
                                            {highlightCodeText(line.beforeText, `cs_${line.lineNum}_a`)}
                                            <input
                                                ref={inputRef}
                                                type="text"
                                                value={userCodeInput}
                                                disabled={isSubmitted || isValidating || isPaused}
                                                onChange={(e) => setUserCodeInput(e.target.value)}
                                                onClick={(e) => e.stopPropagation()}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && !isSubmitted && trimmedInput) {
                                                        e.preventDefault();
                                                        handleSubmit();
                                                    }
                                                }}
                                                placeholder="____"
                                                autoComplete="off"
                                                autoCorrect="off"
                                                autoCapitalize="off"
                                                spellCheck={false}
                                                aria-label="Missing C# code blank"
                                                style={{ width: `${blankChWidth}ch` }}
                                                className={`inline-block px-2.5 py-0.5 mx-1 rounded-md border font-mono font-semibold text-center focus:outline-none focus:ring-2 focus:ring-[#99D3BA] align-baseline ${
                                                    isSubmitted
                                                        ? feedback?.isCorrect
                                                            ? 'bg-[#15503E] border-[#99D3BA] text-[#99D3BA]'
                                                            : 'bg-[#93000A]/40 border-[#FFB4AB] text-[#FFDAD6] line-through'
                                                        : 'bg-[#0C1512] border-[#99D3BA] text-[#99D3BA] placeholder-[#7EB7A0]'
                                                }`}
                                            />
                                            {isSubmitted && !feedback?.isCorrect && (
                                                <span className="inline-flex items-center px-2.5 py-0.5 mx-1 rounded-md bg-[#15503E] border border-[#99D3BA] text-[#99D3BA] font-mono font-bold">
                                                    {feedback?.solution}
                                                </span>
                                            )}
                                            {highlightCodeText(line.afterText, `cs_${line.lineNum}_b`)}
                                        </>
                                    ) : (
                                        highlightCodeText(line.text, `cs_${line.lineNum}`) || ' '
                                    )}
                                </pre>
                            </div>
                        ))}
                    </div>
                </div>

                {isSubmitted && feedback && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status={feedback.isCorrect ? 'correct' : 'incorrect'}
                            title={
                                feedback.isCorrect
                                    ? `Correct! +${feedback.addedPoints} pts earned.${
                                          feedback.streakBonus > 0 ? ` (+${feedback.streakBonus} streak bonus)` : ''
                                      }`
                                    : `Incorrect — Expected "${feedback.solution}".`
                            }
                            message={feedback.explanation}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default CompleteTheCodeEngine;
