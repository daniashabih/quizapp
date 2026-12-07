import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
    CheckCircle2,
    XCircle,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    Trophy,
    Flame,
    Code2,
    Loader2,
    Check,
    Keyboard,
    ListFilter,
    Lightbulb,
    Terminal,
    BookOpen,
    Layers,
    Sparkles
} from 'lucide-react';
import gameService from '../../../services/gameService';
import TechIcon from '../components/TechIcon';

const CSHARP_KEYWORDS = new Set([
    'using', 'namespace', 'class', 'struct', 'record', 'interface', 'enum',
    'public', 'private', 'protected', 'internal', 'static', 'readonly', 'const',
    'virtual', 'override', 'abstract', 'sealed', 'async', 'await', 'new', 'this',
    'base', 'return', 'if', 'else', 'switch', 'case', 'break', 'continue',
    'default', 'for', 'foreach', 'in', 'while', 'do', 'try', 'catch', 'finally',
    'throw', 'get', 'set', 'void', 'null', 'true', 'false', 'var', 'out', 'ref'
]);

const CSHARP_TYPES = new Set([
    'string', 'int', 'double', 'float', 'decimal', 'bool', 'char', 'long',
    'byte', 'object', 'Console', 'Math', 'Convert', 'Exception',
    'DivideByZeroException', 'Program', 'List', 'Dictionary', 'Action', 'Func'
]);

const TOKEN_REGEX = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

/**
 * Lightweight C# syntax highlighter for inline code segments.
 * Returns React spans with dark-IDE optimized colors.
 */
function renderHighlightedCsharp(segment) {
    if (!segment) return null;
    const parts = segment.split(TOKEN_REGEX);
    return parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('//')) {
            return <span key={idx} className="text-[#6b8f7a] italic">{part}</span>;
        }
        if (part.startsWith('"') && part.endsWith('"')) {
            return <span key={idx} className="text-[#e8b86d]">{part}</span>;
        }
        if (/^\d+(?:\.\d+)?$/.test(part)) {
            return <span key={idx} className="text-[#f78c6c]">{part}</span>;
        }
        if (CSHARP_KEYWORDS.has(part)) {
            return <span key={idx} className="text-[#c792ea] font-semibold">{part}</span>;
        }
        if (CSHARP_TYPES.has(part)) {
            return <span key={idx} className="text-[#7fdbca]">{part}</span>;
        }
        return <span key={idx}>{part}</span>;
    });
}

function isWorkbookChallenge(challenge) {
    if (!challenge) return false;
    if (typeof challenge.order === 'number' && challenge.order >= 106) return true;
    const match = String(challenge.id || '').match(/(\d+)$/);
    return match ? Number(match[1]) >= 106 : false;
}

function getDifficultyBadgeStyle(difficulty) {
    switch (String(difficulty || '').toLowerCase()) {
        case 'beginner':
            return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
        case 'intermediate':
            return 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25';
        case 'advanced':
            return 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/25';
        default:
            return 'bg-[var(--muted-bg)] text-[var(--foreground-secondary)] border-[var(--card-border)]';
    }
}

export const CompleteTheCodeEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    technology = 'csharp',
    difficulty = 'All Levels',
    hideDifficultyFilter = false
}) => {
    const [allChallenges, setAllChallenges] = useState([]);
    const [trackFilter, setTrackFilter] = useState('all'); // 'all' | 'workbook'
    const [currentIdx, setCurrentIdx] = useState(0);
    const [selectedDifficulty, setSelectedDifficulty] = useState(difficulty || 'All Levels');
    const [inputMode, setInputMode] = useState('choice'); // 'choice' | 'type'
    const [userCodeInput, setUserCodeInput] = useState('');
    const [selectedOption, setSelectedOption] = useState(null);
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
    const [showHint, setShowHint] = useState(false);
    const [showResultScreen, setShowResultScreen] = useState(false);
    const [earnedStreakBonus, setEarnedStreakBonus] = useState(0);

    const inputRef = useRef(null);
    const isMountedRef = useRef(true);

    // Keep difficulty synced with parent prop when controlled by GamePlayer
    useEffect(() => {
        setSelectedDifficulty(difficulty || 'All Levels');
    }, [difficulty]);

    const resetQuestionState = useCallback(() => {
        setUserCodeInput('');
        setSelectedOption(null);
        setIsSubmitted(false);
        setFeedback(null);
        setShowHint(false);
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

    // Check for saved session progress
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

    // Clamp index if filtered list shrinks
    useEffect(() => {
        if (challenges.length > 0 && currentIdx >= challenges.length) {
            setCurrentIdx(0);
            resetQuestionState();
        }
    }, [challenges.length, currentIdx, resetQuestionState]);

    const currentChallenge = challenges[currentIdx] || null;

    // Focus input field when entering type mode
    useEffect(() => {
        if (inputMode === 'type' && inputRef.current && !isSubmitted) {
            inputRef.current.focus();
        }
    }, [inputMode, currentIdx, isSubmitted]);

    const handleSelectOption = useCallback((opt) => {
        if (isSubmitted || isPaused || isValidating) return;
        setSelectedOption(opt);
        setUserCodeInput(opt);
    }, [isSubmitted, isPaused, isValidating]);

    const handleSubmit = useCallback(async () => {
        const finalSubmission = (inputMode === 'type' ? userCodeInput : selectedOption || userCodeInput).trim();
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
                isCorrect = finalSubmission.toLowerCase().replace(/\s+/g, ' ') === solution.toLowerCase().replace(/\s+/g, ' ');
            }
        } catch {
            isCorrect = finalSubmission.toLowerCase().replace(/\s+/g, ' ') === solution.toLowerCase().replace(/\s+/g, ' ');
        }

        const questionPoints = currentChallenge.points || (currentChallenge.difficulty === 'Advanced' ? 200 : currentChallenge.difficulty === 'Intermediate' ? 150 : 100);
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
            if (onScoreUpdate) onScoreUpdate(updatedScore);
        } else {
            setStreak(0);
            setIncorrectCount(prev => prev + 1);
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
        inputMode, userCodeInput, selectedOption, isSubmitted, isPaused, isValidating,
        currentChallenge, streak, maxStreak, score, onScoreUpdate, currentIdx,
        correctCount, incorrectCount, selectedDifficulty
    ]);

    const finishGame = useCallback(() => {
        setShowResultScreen(true);
        gameService.clearProgress('complete-the-code').catch(() => null);

        const total = challenges.length;
        const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 100;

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

    // Keyboard shortcuts: 1-4 to pick options, Enter to check/advance, H for hint
    useEffect(() => {
        const onKeyDown = (e) => {
            if (isPaused || loading || showResultScreen || !currentChallenge) return;
            const tag = e.target?.tagName?.toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

            if (e.key >= '1' && e.key <= '4' && inputMode === 'choice' && !isSubmitted) {
                const idx = Number(e.key) - 1;
                const opts = currentChallenge.options;
                if (Array.isArray(opts) && opts[idx] !== undefined) {
                    e.preventDefault();
                    handleSelectOption(opts[idx]);
                }
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (!isSubmitted) {
                    handleSubmit();
                } else {
                    handleNext();
                }
            } else if ((e.key === 'h' || e.key === 'H') && currentChallenge.hints) {
                e.preventDefault();
                setShowHint(prev => !prev);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isPaused, loading, showResultScreen, currentChallenge, inputMode, isSubmitted, handleSelectOption, handleSubmit, handleNext]);

    // Parse code segments before and after the blank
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

    // Split code into numbered lines, keeping the interactive blank inline on its exact line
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

    const activeBlankToken = (inputMode === 'type' ? userCodeInput : selectedOption || userCodeInput).trim();

    const useTwoColumnOptions = useMemo(() => {
        const opts = currentChallenge?.options;
        if (!Array.isArray(opts)) return false;
        return opts.some(opt => String(opt).length > 12);
    }, [currentChallenge]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-12 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl max-w-4xl mx-auto w-full min-h-[380px] shadow-sm">
                <div className="relative mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                        <TechIcon slug="csharp" className="w-8 h-8" />
                    </div>
                    <Loader2 size={22} className="animate-spin text-emerald-500 absolute -top-1.5 -right-1.5" />
                </div>
                <h3 className="text-sm font-black text-[var(--foreground)] mb-1">Preparing C# Interactive Studio...</h3>
                <p className="text-xs text-[var(--foreground-muted)]">Loading code-completion challenges and syntax checks</p>
            </div>
        );
    }

    if (!currentChallenge || challenges.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-10 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl max-w-2xl mx-auto w-full text-center shadow-sm">
                <Code2 size={40} className="text-emerald-500 mb-3" />
                <h3 className="text-base font-black text-[var(--foreground)] mb-1">No Challenges Found</h3>
                <p className="text-xs text-[var(--foreground-muted)] mb-5">
                    We could not find C# challenges matching level "{selectedDifficulty}".
                </p>
                <button
                    onClick={() => { setSelectedDifficulty('All Levels'); setTrackFilter('all'); loadChallenges(); }}
                    className="px-4 py-2 rounded-xl bg-[#193D35] dark:bg-emerald-500 text-white dark:text-stone-950 font-bold text-xs transition-colors cursor-pointer"
                >
                    Reset Filters
                </button>
            </div>
        );
    }

    // FINAL RESULTS SCREEN
    if (showResultScreen) {
        const total = challenges.length;
        const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 100;
        const isMaster = percentage >= 80;

        return (
            <div className="flex flex-col gap-6 p-6 sm:p-8 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl shadow-xl max-w-2xl mx-auto w-full text-center animate-in fade-in zoom-in-95 duration-300">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#193D35] to-emerald-500 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                    <Trophy size={32} className="text-white" />
                </div>

                <div>
                    <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 inline-block mb-2">
                        Session Completed
                    </span>
                    <h2 className="text-2xl font-black text-[var(--foreground)]">C# Complete the Code</h2>
                    <p className="text-xs text-[var(--foreground-muted)] mt-1">
                        {isMaster ? 'Masterful work! Your C# syntax skills are rock solid.' : 'Good effort! Review the code explanations to sharpen your accuracy.'}
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                        <span className="text-[10px] uppercase font-bold text-[var(--foreground-muted)] block mb-1">Total Score</span>
                        <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{score}</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                        <span className="text-[10px] uppercase font-bold text-[var(--foreground-muted)] block mb-1">Accuracy</span>
                        <span className="text-xl font-black text-violet-600 dark:text-violet-400">{percentage}%</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                        <span className="text-[10px] uppercase font-bold text-[var(--foreground-muted)] block mb-1">Solved</span>
                        <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{correctCount} / {total}</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                        <span className="text-[10px] uppercase font-bold text-[var(--foreground-muted)] block mb-1">Best Streak</span>
                        <span className="text-xl font-black text-amber-500 inline-flex items-center gap-1 justify-center">
                            {maxStreak} <Flame size={16} />
                        </span>
                    </div>
                </div>

                {earnedStreakBonus > 0 && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center justify-center gap-2">
                        <Flame size={16} /> Earned +{earnedStreakBonus} points in consecutive streak bonuses!
                    </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                    <button
                        onClick={handleRestart}
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#193D35] hover:bg-[#122C26] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-stone-950 font-bold text-xs transition-colors shadow-md cursor-pointer"
                    >
                        <RotateCcw size={15} /> Play Again
                    </button>
                    <Link
                        to="/games?tech=csharp"
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground)] font-bold text-xs transition-colors"
                    >
                        Back to C# Games
                    </Link>
                </div>
            </div>
        );
    }

    const progressPct = Math.round(((currentIdx + 1) / challenges.length) * 100);
    const challengePoints = currentChallenge.points || (currentChallenge.difficulty === 'Advanced' ? 200 : currentChallenge.difficulty === 'Intermediate' ? 150 : 100);
    const isWorkbook = isWorkbookChallenge(currentChallenge);

    return (
        <div className="flex flex-col gap-3.5 max-w-4xl mx-auto w-full">
            {/* Unified Challenge Studio Card */}
            <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
                {/* Mission Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
                            <TechIcon slug="csharp" className="w-6 h-6" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-md bg-[#193D35]/10 dark:bg-emerald-500/15 text-[#193D35] dark:text-emerald-300">
                                    #{String(currentIdx + 1).padStart(2, '0')}
                                </span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getDifficultyBadgeStyle(currentChallenge.difficulty)}`}>
                                    {currentChallenge.difficulty || 'Beginner'}
                                </span>
                                {currentChallenge.topic && (
                                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--muted-bg)] text-[var(--foreground-muted)] border border-[var(--card-border)]">
                                        {currentChallenge.topic}
                                    </span>
                                )}
                                {isWorkbook && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25 inline-flex items-center gap-1">
                                        <BookOpen size={10} /> Workbook
                                    </span>
                                )}
                            </div>
                            <h2 className="text-base sm:text-lg font-black text-[var(--foreground)] tracking-tight mt-1 leading-snug">
                                {currentChallenge.title}
                            </h2>
                            {currentChallenge.description && (
                                <p className="text-xs text-[var(--foreground-secondary)] mt-0.5 leading-relaxed">
                                    {currentChallenge.description}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Reward & Streak Chips */}
                    <div className="flex items-center gap-2 shrink-0 sm:pt-0.5">
                        {streak >= 2 && (
                            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-600 dark:text-amber-400 text-[11px] font-black">
                                <Flame size={13} />
                                <span>{streak}x</span>
                            </div>
                        )}
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[11px] font-black">
                            <Sparkles size={12} />
                            <span>+{challengePoints} pts</span>
                        </div>
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] text-[var(--foreground-secondary)] text-[11px] font-bold">
                            <CheckCircle2 size={12} className="text-emerald-500" />
                            <span>{correctCount}</span>
                        </div>
                    </div>
                </div>

                {/* Track Switcher + Progress & Challenge Stepper */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-3 border-t border-[var(--card-border)]">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Show Difficulty Tabs ONLY when embedded standalone without GamePlayer's bar */}
                        {!hideDifficultyFilter && (
                            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                                {['All Levels', 'Beginner', 'Intermediate', 'Advanced'].map((diff) => (
                                    <button
                                        key={diff}
                                        type="button"
                                        onClick={() => setSelectedDifficulty(diff)}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                                            selectedDifficulty === diff
                                                ? 'bg-[#193D35] dark:bg-emerald-500 text-white dark:text-stone-950 shadow-xs'
                                                : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
                                        }`}
                                    >
                                        {diff}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Track Filter: All Challenges vs Practice Workbook */}
                        {workbookCount > 0 && (
                            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                                <button
                                    type="button"
                                    onClick={() => handleTrackChange('all')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                                        trackFilter === 'all'
                                            ? 'bg-[var(--card-bg)] text-[var(--foreground)] shadow-xs border border-[var(--card-border)]'
                                            : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
                                    }`}
                                >
                                    <Layers size={11} />
                                    <span>All ({allChallenges.length})</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleTrackChange('workbook')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                                        trackFilter === 'workbook'
                                            ? 'bg-[#193D35] dark:bg-emerald-500 text-white dark:text-stone-950 shadow-xs'
                                            : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
                                    }`}
                                >
                                    <BookOpen size={11} />
                                    <span>Workbook ({workbookCount})</span>
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Progress Bar & Quick Jump Stepper */}
                    <div className="flex items-center gap-2.5 w-full md:w-auto">
                        <div className="flex items-center gap-2 flex-1 md:w-44">
                            <div className="flex-1 bg-[var(--muted-bg)] border border-[var(--card-border)] h-2 rounded-full overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-[#193D35] via-emerald-500 to-violet-500 h-full transition-all duration-300 rounded-full"
                                    style={{ width: `${progressPct}%` }}
                                />
                            </div>
                            <span className="text-[11px] font-mono font-bold text-[var(--foreground-muted)] whitespace-nowrap">
                                {currentIdx + 1}/{challenges.length}
                            </span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                            <button
                                type="button"
                                onClick={handlePrev}
                                disabled={currentIdx === 0}
                                className="p-1.5 rounded-lg bg-[var(--muted-bg)] border border-[var(--card-border)] text-[var(--foreground-secondary)] hover:text-[var(--foreground)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                title="Previous Challenge"
                                aria-label="Previous Challenge"
                            >
                                <ChevronLeft size={14} />
                            </button>
                            <select
                                value={currentIdx}
                                onChange={(e) => {
                                    setCurrentIdx(Number(e.target.value));
                                    resetQuestionState();
                                }}
                                aria-label="Jump to challenge"
                                className="text-[11px] font-bold px-2 py-1 rounded-lg bg-[var(--muted-bg)] border border-[var(--card-border)] text-[var(--foreground)] max-w-[140px] cursor-pointer focus:outline-hidden focus:border-emerald-500"
                            >
                                {challenges.map((ch, i) => (
                                    <option key={ch.id || i} value={i}>
                                        #{i + 1} · {ch.title}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={handleNext}
                                className="p-1.5 rounded-lg bg-[var(--muted-bg)] border border-[var(--card-border)] text-[var(--foreground-secondary)] hover:text-[var(--foreground)] cursor-pointer transition-colors"
                                title="Skip to Next Challenge"
                                aria-label="Next Challenge"
                            >
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* IDE Code Editor */}
                <div className="rounded-2xl overflow-hidden border border-[#23322b] bg-[#0e1512] text-[#dce7e1] font-mono shadow-lg">
                    {/* Editor Window Chrome */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-[#090e0c] border-b border-[#1c2822] select-none">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block shrink-0" />
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block shrink-0" />
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block shrink-0" />
                            <div className="ml-2 px-2.5 py-0.5 rounded-md bg-[#14201b] border border-[#22332b] text-[#9bb5a7] text-[11px] font-sans font-semibold flex items-center gap-1.5 truncate">
                                <Terminal size={12} className="text-emerald-400 shrink-0" />
                                <span>Program.cs</span>
                                <span className="text-[10px] text-[#5e7a6b] font-mono hidden sm:inline">C# .NET</span>
                            </div>
                        </div>

                        {/* Segmented Input Mode Switch */}
                        <div className="flex items-center gap-1 bg-[#14201b] p-0.5 rounded-lg border border-[#22332b] shrink-0">
                            <button
                                type="button"
                                onClick={() => setInputMode('choice')}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-sans font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                                    inputMode === 'choice'
                                        ? 'bg-emerald-500 text-stone-950 shadow-xs'
                                        : 'text-[#8ea89a] hover:text-white'
                                }`}
                                title="Multiple Choice Mode"
                            >
                                <ListFilter size={11} /> Choices
                            </button>
                            <button
                                type="button"
                                onClick={() => setInputMode('type')}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-sans font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                                    inputMode === 'type'
                                        ? 'bg-emerald-500 text-stone-950 shadow-xs'
                                        : 'text-[#8ea89a] hover:text-white'
                                }`}
                                title="Direct Type Mode"
                            >
                                <Keyboard size={11} /> Type In
                            </button>
                        </div>
                    </div>

                    {/* Code Lines with Line-Number Gutter & Syntax Highlighting */}
                    <div className="py-3 sm:py-4 overflow-x-auto text-xs sm:text-[13.5px] leading-6">
                        <div className="min-w-fit">
                            {codeLines.map((line) => (
                                <div
                                    key={line.lineNum}
                                    className={`flex items-baseline px-3 sm:px-4 ${
                                        line.hasBlank
                                            ? 'bg-emerald-500/[0.07] border-l-2 border-emerald-400'
                                            : 'border-l-2 border-transparent hover:bg-white/[0.02]'
                                    }`}
                                >
                                    <span className="w-7 sm:w-8 pr-3 text-right select-none text-[11px] text-[#4c6659] shrink-0">
                                        {line.lineNum}
                                    </span>
                                    <pre className="whitespace-pre font-mono m-0 flex-1">
                                        {line.hasBlank ? (
                                            <>
                                                {renderHighlightedCsharp(line.beforeText)}
                                                <span
                                                    onClick={() => {
                                                        if (!isSubmitted && inputMode !== 'type') {
                                                            setInputMode('type');
                                                        }
                                                    }}
                                                    className={`inline-flex items-center justify-center min-w-[72px] px-2.5 py-0.5 mx-1 rounded-md border font-mono font-bold transition-all cursor-pointer align-baseline ${
                                                        isSubmitted
                                                            ? feedback?.isCorrect
                                                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-2 ring-emerald-500/25'
                                                                : 'bg-rose-500/20 border-rose-400 text-rose-300 ring-2 ring-rose-500/25 line-through'
                                                            : activeBlankToken
                                                            ? 'bg-violet-500/25 border-violet-400 text-violet-100 ring-2 ring-violet-500/25'
                                                            : 'bg-emerald-500/12 border-dashed border-emerald-400/70 text-emerald-300'
                                                    }`}
                                                    title="Interactive code gap: pick an option below or click to type"
                                                >
                                                    {activeBlankToken || '_____'}
                                                </span>
                                                {isSubmitted && !feedback?.isCorrect && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 mx-1 rounded-md bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-mono font-bold animate-in fade-in">
                                                        {feedback?.solution}
                                                    </span>
                                                )}
                                                {renderHighlightedCsharp(line.afterText)}
                                            </>
                                        ) : (
                                            renderHighlightedCsharp(line.text) || ' '
                                        )}
                                    </pre>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Answer Input Deck */}
                <div className="flex flex-col gap-3">
                    {/* Mode 1: Multiple Choice Options */}
                    {inputMode === 'choice' && Array.isArray(currentChallenge.options) && currentChallenge.options.length > 0 && (
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-[var(--foreground-muted)] uppercase tracking-wider">
                                    Select the Missing C# Token
                                </span>
                                <span className="text-[10px] text-[var(--foreground-muted)] hidden sm:inline">
                                    Shortcut: press <kbd className="px-1.5 py-0.5 rounded bg-[var(--muted-bg)] border border-[var(--card-border)] font-mono">1</kbd>–<kbd className="px-1.5 py-0.5 rounded bg-[var(--muted-bg)] border border-[var(--card-border)] font-mono">4</kbd> &amp; <kbd className="px-1.5 py-0.5 rounded bg-[var(--muted-bg)] border border-[var(--card-border)] font-mono">Enter</kbd>
                                </span>
                            </div>
                            <div className={`grid gap-2.5 ${useTwoColumnOptions ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
                                {currentChallenge.options.map((opt, idx) => {
                                    const isSelected = selectedOption === opt;
                                    const isOptionCorrect = isSubmitted && opt === (feedback?.solution || currentChallenge.solution);
                                    const isOptionWrong = isSubmitted && isSelected && !feedback?.isCorrect;

                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            disabled={isSubmitted || isValidating}
                                            onClick={() => handleSelectOption(opt)}
                                            className={`group flex items-center gap-2.5 p-3 rounded-2xl border text-xs sm:text-sm font-mono font-bold transition-all text-left cursor-pointer disabled:cursor-default ${
                                                isOptionCorrect
                                                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-xs'
                                                    : isOptionWrong
                                                    ? 'bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300'
                                                    : isSelected
                                                    ? 'bg-[#193D35] dark:bg-emerald-500 text-white dark:text-stone-950 border-[#193D35] dark:border-emerald-500 shadow-md -translate-y-0.5'
                                                    : 'bg-[var(--muted-bg)] hover:bg-[var(--hover-bg)] hover:border-emerald-500/50 border-[var(--card-border)] text-[var(--foreground)]'
                                            }`}
                                        >
                                            <span
                                                className={`w-6 h-6 rounded-lg text-[10px] font-sans font-black flex items-center justify-center shrink-0 border transition-colors ${
                                                    isOptionCorrect
                                                        ? 'bg-emerald-500 text-white border-emerald-500'
                                                        : isOptionWrong
                                                        ? 'bg-rose-500 text-white border-rose-500'
                                                        : isSelected
                                                        ? 'bg-white/20 text-current border-white/30 dark:bg-black/15 dark:border-black/20'
                                                        : 'bg-[var(--card-bg)] text-[var(--foreground-muted)] border-[var(--card-border)] group-hover:border-emerald-500/40'
                                                }`}
                                            >
                                                {idx + 1}
                                            </span>
                                            <span className="flex-1 break-words">{opt}</span>
                                            {isOptionCorrect && <Check size={15} className="shrink-0 text-emerald-500" />}
                                            {isOptionWrong && <XCircle size={15} className="shrink-0 text-rose-500" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Mode 2: Direct Text Input */}
                    {inputMode === 'type' && (
                        <div className="flex flex-col gap-2">
                            <label className="text-[11px] font-bold text-[var(--foreground-muted)] uppercase tracking-wider">
                                Type the Missing C# Token
                            </label>
                            <div className="relative flex items-center">
                                <span className="absolute left-3.5 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 select-none">
                                    &gt;_
                                </span>
                                <input
                                    ref={inputRef}
                                    type="text"
                                    disabled={isSubmitted || isValidating}
                                    value={userCodeInput}
                                    onChange={(e) => setUserCodeInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !isSubmitted && userCodeInput.trim()) {
                                            handleSubmit();
                                        }
                                    }}
                                    placeholder="Type keyword, operator, or expression..."
                                    className="w-full pl-10 pr-16 py-3 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] text-[var(--foreground)] font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                                />
                                {userCodeInput && !isSubmitted && (
                                    <button
                                        type="button"
                                        onClick={() => setUserCodeInput('')}
                                        className="absolute right-3 text-xs font-semibold text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Action Bar: Hint & Check/Next */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--card-border)]">
                        <div className="flex items-center gap-2">
                            {currentChallenge.hints && (
                                <button
                                    type="button"
                                    onClick={() => setShowHint(prev => !prev)}
                                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                        showHint
                                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                            : 'bg-[var(--muted-bg)] text-[var(--foreground-secondary)] hover:text-amber-600 dark:hover:text-amber-400 border border-[var(--card-border)]'
                                    }`}
                                >
                                    <Lightbulb size={14} className={showHint ? 'text-amber-500' : ''} />
                                    <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-2.5">
                            {!isSubmitted ? (
                                <button
                                    type="button"
                                    disabled={!activeBlankToken || isValidating}
                                    onClick={handleSubmit}
                                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs transition-all ${
                                        activeBlankToken && !isValidating
                                            ? 'bg-[#193D35] hover:bg-[#122C26] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-stone-950 shadow-md cursor-pointer'
                                            : 'bg-[var(--muted-bg)] text-[var(--foreground-muted)] border border-[var(--card-border)] cursor-not-allowed opacity-65'
                                    }`}
                                >
                                    {isValidating ? (
                                        <>
                                            <Loader2 size={14} className="animate-spin" /> Checking...
                                        </>
                                    ) : (
                                        <>
                                            <Check size={14} /> Check Answer
                                        </>
                                    )}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
                                >
                                    <span>{currentIdx + 1 < challenges.length ? 'Next Challenge' : 'View Results'}</span>
                                    <ArrowRight size={14} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Hint Card */}
                    {showHint && currentChallenge.hints && (
                        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5 animate-in fade-in">
                            <Lightbulb size={16} className="shrink-0 mt-0.5 text-amber-500" />
                            <div>
                                <span className="font-black block mb-0.5">Hint</span>
                                <span className="leading-relaxed">{currentChallenge.hints}</span>
                            </div>
                        </div>
                    )}

                    {/* Educational Feedback Card */}
                    {isSubmitted && feedback && (
                        <div className={`p-4 rounded-2xl border text-xs leading-relaxed animate-in fade-in ${
                            feedback.isCorrect
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-100'
                                : 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-100'
                        }`}>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                <div className="flex items-center gap-2 font-black text-sm">
                                    {feedback.isCorrect ? (
                                        <>
                                            <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
                                            <span>Correct!</span>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle size={18} className="text-rose-500 shrink-0" />
                                            <span>
                                                Incorrect — Expected{' '}
                                                <code className="px-2 py-0.5 rounded-md bg-black/10 dark:bg-white/10 font-mono text-xs">
                                                    {feedback.solution}
                                                </code>
                                            </span>
                                        </>
                                    )}
                                </div>
                                {feedback.isCorrect && (
                                    <div className="flex items-center gap-1.5">
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-black text-[11px]">
                                            +{feedback.addedPoints} pts
                                        </span>
                                        {feedback.streakBonus > 0 && (
                                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-black text-[11px] inline-flex items-center gap-1">
                                                <Flame size={11} /> +{feedback.streakBonus} streak
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>

                            {feedback.explanation && (
                                <p className="opacity-90 pl-6 leading-relaxed">
                                    {feedback.explanation}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CompleteTheCodeEngine;
