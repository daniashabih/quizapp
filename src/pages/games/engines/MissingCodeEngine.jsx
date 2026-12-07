import React, { useState, useEffect } from 'react';
import { HelpCircle, CheckCircle2, XCircle, ArrowRight, Sparkles, Loader2, Terminal } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import gameService from '../../../services/gameService';
import TechIcon from '../components/TechIcon';

const FALLBACK_MISSING_CODE_CHALLENGES = [
    {
        id: 'mc_1',
        title: 'Promise All Settlement',
        language: 'javascript',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Beginner',
        codeBefore: `async function loadData() {\n    const [users, posts] = await Promise.`,
        blank: 'all',
        codeAfter: `([\n        fetchUsers(),\n        fetchPosts()\n    ]);\n    return { users, posts };\n}`,
        options: ['all', 'race', 'any', 'resolve'],
        explanation: '`Promise.all` accepts an iterable of promises and fulfills only when all of the input promises have fulfilled.'
    },
    {
        id: 'mc_2',
        title: 'Python List Comprehension Filtering',
        language: 'python',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Beginner',
        codeBefore: `numbers = [1, 2, 3, 4, 5, 6]\nevens = [n for n in numbers `,
        blank: 'if',
        codeAfter: ` n % 2 == 0]\nprint(evens)`,
        options: ['if', 'where', 'filter', 'when'],
        explanation: 'In Python, the `if` keyword filters items in a list comprehension: `[expr for item in iterable if condition]`.'
    },
    {
        id: 'mc_3',
        title: 'SQL Aggregate Group Filtering',
        language: 'sql',
        technology: 'sql',
        technologyName: 'SQL',
        difficulty: 'Intermediate',
        codeBefore: `SELECT department, COUNT(*)\nFROM employees\nGROUP BY department\n`,
        blank: 'HAVING',
        codeAfter: ` COUNT(*) >= 5;`,
        options: ['HAVING', 'WHERE', 'LIMIT', 'FILTER'],
        explanation: '`HAVING` filters rows AFTER aggregation has occurred, whereas `WHERE` filters rows BEFORE aggregation.'
    },
    {
        id: 'mc_4',
        title: 'React Stateful Counter Hook',
        language: 'javascript',
        technology: 'react',
        technologyName: 'React.js',
        difficulty: 'Beginner',
        codeBefore: `import React, { `,
        blank: 'useState',
        codeAfter: ` } from 'react';\n\nfunction Counter() {\n    const [count, setCount] = useState(0);\n    return <button onClick={() => setCount(c => c + 1)}>{count}</button>;\n}`,
        options: ['useState', 'useEffect', 'useMemo', 'useReducer'],
        explanation: '`useState` is the core React hook that declares local state variables that persist across re-renders.'
    }
];

const BLANK_SENTINEL = '\u0000__HANGBUG_BLANK__\u0000';

const EXTENSION_BY_LANG = {
    javascript: 'snippet.js',
    js: 'snippet.js',
    typescript: 'snippet.ts',
    ts: 'snippet.ts',
    react: 'Component.jsx',
    nextjs: 'page.jsx',
    python: 'snippet.py',
    sql: 'query.sql',
    mysql: 'query.sql',
    postgresql: 'query.sql',
    csharp: 'Program.cs',
    php: 'index.php',
    laravel: 'Controller.php',
    dart: 'main.dart',
    flutter: 'widget.dart',
    html: 'index.html',
    css: 'styles.css',
    java: 'Main.java',
};

const CODE_TOKEN_REGEX = /(\/\/[^\n]*|#[^\n]*|--[^\n]*|`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b(?:async|await|function|const|let|var|return|import|from|export|default|for|in|if|else|elif|def|print|while|switch|case|break|class|public|private|protected|static|void|using|new|try|catch|finally|throw|true|false|null|undefined|SELECT|FROM|WHERE|GROUP|BY|HAVING|ORDER|ASC|DESC|LIMIT|JOIN|ON|AS|COUNT|SUM|AVG|INTO|VALUES|INSERT|UPDATE)\b|\b\d+(?:\.\d+)?\b)/g;

const KEYWORDS_SET = new Set([
    'async', 'await', 'function', 'const', 'let', 'var', 'return', 'import', 'from',
    'export', 'default', 'for', 'in', 'if', 'else', 'elif', 'def', 'print', 'while',
    'switch', 'case', 'break', 'class', 'public', 'private', 'protected', 'static',
    'void', 'using', 'new', 'try', 'catch', 'finally', 'throw', 'true', 'false',
    'null', 'undefined', 'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER',
    'ASC', 'DESC', 'LIMIT', 'JOIN', 'ON', 'AS', 'COUNT', 'SUM', 'AVG', 'INTO', 'VALUES',
    'INSERT', 'UPDATE',
]);

function highlightCodeText(text, keyPrefix = 'tok') {
    if (!text) return null;
    const parts = [];
    let lastIndex = 0;
    let match;
    let partIdx = 0;

    CODE_TOKEN_REGEX.lastIndex = 0;
    while ((match = CODE_TOKEN_REGEX.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }
        const token = match[0];
        let className = 'text-slate-100';
        if (token.startsWith('//') || token.startsWith('#') || token.startsWith('--')) {
            className = 'text-emerald-300/60 italic';
        } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
            className = 'text-amber-300';
        } else if (KEYWORDS_SET.has(token)) {
            className = 'text-violet-300 font-semibold';
        } else if (/^\d/.test(token)) {
            className = 'text-teal-300';
        }
        parts.push(
            <span key={`${keyPrefix}_${partIdx++}`} className={className}>
                {token}
            </span>
        );
        lastIndex = CODE_TOKEN_REGEX.lastIndex;
    }

    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }
    return parts;
}

export const MissingCodeEngine = ({ onGameOver, onScoreUpdate, isPaused, technology, difficulty }) => {
    const shouldReduceMotion = useReducedMotion();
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
                } else if (technology && technology !== 'all') {
                    const filtered = FALLBACK_MISSING_CODE_CHALLENGES.filter(c =>
                        c.technology === technology.toLowerCase()
                    );
                    if (isMounted && filtered.length > 0) {
                        setChallenges(filtered);
                        setChallengeIdx(0);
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

        let newScore = score;
        if (isMatch) {
            newScore = score + (challenge.points || 200);
            setScore(newScore);
            setCorrectCount(prev => prev + 1);
            if (onScoreUpdate) onScoreUpdate(newScore);
        }
    };

    const handleNext = () => {
        if (challengeIdx + 1 < challenges.length) {
            setChallengeIdx(prev => prev + 1);
            setSelectedOption(null);
            setIsSubmitted(false);
            setVerificationResult(null);
        } else {
            if (onGameOver) {
                const total = challenges.length;
                const correct = correctCount + (verificationResult?.isMatch ? 1 : 0);
                onGameOver({
                    score,
                    accuracy: Math.round((correct / total) * 100),
                    metadata: { challengesCompleted: total, correctCount: correct, technology }
                });
            }
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-14 bg-white dark:bg-[var(--card-bg)] border border-emerald-950/10 dark:border-[var(--card-border)] rounded-3xl shadow-xl max-w-3xl mx-auto w-full">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-3">
                    <Loader2 size={26} className="animate-spin text-[#193D35] dark:text-emerald-400" />
                </div>
                <p className="text-sm font-bold text-[var(--foreground)]">Loading {technology && technology !== 'all' ? technology : 'coding'} syntax gaps...</p>
                <p className="text-xs text-[var(--foreground-muted)] mt-1">Preparing missing token challenge</p>
            </div>
        );
    }

    const isCorrect = verificationResult ? verificationResult.isMatch : (selectedOption === challenge.blank);
    const techKey = String(challenge.technology || challenge.language || 'javascript').toLowerCase().trim();
    const techDisplay = challenge.technologyName || (challenge.language ? String(challenge.language).toUpperCase() : 'Code');
    const fileLabel = EXTENSION_BY_LANG[techKey] || 'snippet.code';
    const progressPercent = challenges.length > 0 ? Math.round(((challengeIdx + 1) / challenges.length) * 100) : 100;

    const combinedLines = `${challenge.codeBefore || ''}${BLANK_SENTINEL}${challenge.codeAfter || ''}`.split('\n');

    const renderBlankSlot = () => (
        <span
            className={`inline-flex items-center justify-center min-w-[56px] px-2.5 py-0.5 mx-0.5 rounded-lg border font-mono text-xs sm:text-sm font-black transition-all duration-200 ${
                isSubmitted
                    ? isCorrect
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-xs shadow-emerald-500/30'
                        : 'bg-rose-500/25 border-rose-400 text-rose-200 shadow-xs shadow-rose-500/30'
                    : selectedOption
                    ? 'bg-violet-500/30 border-violet-400 text-violet-100 shadow-xs shadow-violet-500/30'
                    : 'bg-violet-500/15 border-violet-400/60 text-violet-200 border-dashed animate-pulse'
            }`}
        >
            {selectedOption || '_____'}
        </span>
    );

    return (
        <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-3xl mx-auto bg-white dark:bg-[var(--card-bg)] border border-emerald-950/10 dark:border-[var(--card-border)] rounded-3xl shadow-xl shadow-emerald-950/5 overflow-hidden"
        >
            {/* Top Brand Gradient Accent */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#193D35] via-emerald-500 to-[#7C3AED]" />

            <AnimatePresence mode="wait">
                <motion.div
                    key={challenge.id || challengeIdx}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="p-5 sm:p-7 flex flex-col gap-5"
                >
                    {/* Card Header */}
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-emerald-950/8 dark:border-[var(--card-border)]">
                        <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30 text-[11px] font-black uppercase tracking-wider">
                                    {techKey && techKey !== 'general' ? (
                                        <TechIcon slug={techKey} className="w-3.5 h-3.5" />
                                    ) : (
                                        <HelpCircle size={12} />
                                    )}
                                    <span>{techDisplay}</span>
                                </span>
                                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#ECF7F2] dark:bg-emerald-500/15 text-[#193D35] dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/25">
                                    {challenge.difficulty || difficulty || 'All Levels'}
                                </span>
                                <span className="text-xs font-semibold text-[var(--foreground-muted)]">
                                    Challenge {challengeIdx + 1} of {challenges.length}
                                </span>
                            </div>

                            <h2 className="text-lg sm:text-xl font-display font-black text-[var(--foreground)] tracking-tight">
                                {challenge.title}
                            </h2>
                            <p className="text-xs sm:text-[13px] text-[var(--foreground-muted)]">
                                {challenge.description || 'Fill in the missing token to complete working code.'}
                            </p>
                        </div>

                        <div className="shrink-0 px-3.5 py-2 rounded-2xl bg-[#F4FAF7] dark:bg-emerald-500/10 border border-emerald-900/10 dark:border-emerald-500/20 text-right">
                            <span className="text-[10px] uppercase tracking-wider font-extrabold text-[var(--foreground-muted)] block leading-none mb-1">
                                Score
                            </span>
                            <motion.span
                                key={score}
                                initial={shouldReduceMotion ? false : { scale: 1.12 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 0.2 }}
                                className="inline-block text-base font-mono font-black text-[#193D35] dark:text-emerald-400 leading-none"
                            >
                                {score} pts
                            </motion.span>
                        </div>
                    </div>

                    {/* Slim Progress Bar */}
                    <div className="w-full h-1.5 rounded-full bg-emerald-950/5 dark:bg-[var(--muted-bg)] overflow-hidden -mt-2">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-[#193D35] via-emerald-500 to-[#7C3AED] transition-all duration-300"
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>

                    {/* Code Editor Container */}
                    <div className="rounded-2xl overflow-hidden bg-[#0E1D19] border border-[#1E3B33] shadow-inner">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-[#0A1613] border-b border-[#1E3B33]">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                                <span className="ml-2 text-[11px] font-mono text-emerald-100/70 flex items-center gap-1.5">
                                    <Terminal size={12} className="text-emerald-400" />
                                    {fileLabel}
                                </span>
                            </div>
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-violet-500/20 text-violet-200 border border-violet-400/30">
                                Missing Token
                            </span>
                        </div>

                        <div className="p-4 sm:p-5 font-mono text-xs sm:text-sm leading-7 text-slate-100 overflow-x-auto">
                            <div className="min-w-max space-y-0.5">
                                {combinedLines.map((line, lineIdx) => {
                                    const hasBlank = line.includes(BLANK_SENTINEL);
                                    const segments = hasBlank ? line.split(BLANK_SENTINEL) : [line];

                                    return (
                                        <div key={lineIdx} className="flex items-start gap-4">
                                            <span className="select-none w-5 text-right text-[11px] leading-7 text-emerald-200/35 shrink-0">
                                                {lineIdx + 1}
                                            </span>
                                            <pre className="whitespace-pre font-mono m-0">
                                                {hasBlank ? (
                                                    <>
                                                        {highlightCodeText(segments[0], `l${lineIdx}_a`)}
                                                        {renderBlankSlot()}
                                                        {highlightCodeText(segments.slice(1).join(''), `l${lineIdx}_b`)}
                                                    </>
                                                ) : (
                                                    highlightCodeText(line, `l${lineIdx}`)
                                                )}
                                            </pre>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Token Options */}
                    <div className="flex flex-col gap-2.5">
                        <span className="text-[11px] font-extrabold text-[var(--foreground-muted)] uppercase tracking-wider">
                            Select Missing Keyword or Token:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {challenge.options.map((opt, idx) => {
                                const isSelected = selectedOption === opt;
                                const isAnswer = isSubmitted && isSelected && isCorrect;
                                const isWrongSelection = isSubmitted && isSelected && !isCorrect;

                                return (
                                    <motion.button
                                        key={`${opt}_${idx}`}
                                        type="button"
                                        whileHover={shouldReduceMotion || isSubmitted || isPaused || isValidating ? undefined : { y: -2 }}
                                        whileTap={shouldReduceMotion || isSubmitted || isPaused || isValidating ? undefined : { scale: 0.98 }}
                                        onClick={() => handleSelect(opt)}
                                        disabled={isSubmitted || isPaused || isValidating}
                                        className={`min-h-[48px] px-3.5 py-3 rounded-2xl border font-mono text-xs sm:text-sm text-center font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:cursor-default ${
                                            isAnswer
                                                ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-200 ring-2 ring-emerald-500/25 shadow-sm'
                                                : isWrongSelection
                                                ? 'bg-rose-50 dark:bg-rose-500/20 border-rose-500 text-rose-800 dark:text-rose-200 ring-2 ring-rose-500/25 shadow-sm'
                                                : isSelected
                                                ? 'bg-violet-50 dark:bg-violet-500/20 border-[#7C3AED] text-violet-900 dark:text-violet-100 ring-2 ring-[#7C3AED]/25 shadow-sm'
                                                : 'bg-[#F8FAF9] dark:bg-[var(--muted-bg)] border-emerald-950/10 dark:border-[var(--card-border)] text-[var(--foreground)] hover:border-[#7C3AED]/50 hover:bg-violet-50/40 dark:hover:bg-violet-500/10'
                                        }`}
                                    >
                                        {isAnswer && <CheckCircle2 size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />}
                                        {isWrongSelection && <XCircle size={15} className="text-rose-600 dark:text-rose-400 shrink-0" />}
                                        <span className="truncate">{opt}</span>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Verification Feedback */}
                    {isSubmitted && (
                        <motion.div
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-4 rounded-2xl border flex flex-col gap-1.5 ${
                                isCorrect
                                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                                    : 'bg-rose-50 dark:bg-rose-500/15 border-rose-500/40 text-rose-900 dark:text-rose-200'
                            }`}
                        >
                            <div className="flex items-center gap-2 font-extrabold text-sm">
                                {isCorrect ? (
                                    <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                                ) : (
                                    <XCircle size={18} className="text-rose-600 dark:text-rose-400 shrink-0" />
                                )}
                                <span>
                                    {isCorrect
                                        ? `Syntax Restored! (+${challenge.points || 200} pts)`
                                        : `Incorrect Token (Correct: ${challenge.blank || 'Specified keyword'})`}
                                </span>
                            </div>
                            <p className="text-xs leading-relaxed text-[var(--foreground-secondary)] pl-6">
                                {verificationResult?.explanation || challenge.explanation}
                            </p>
                        </motion.div>
                    )}

                    {/* Submission / Next Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-950/8 dark:border-[var(--card-border)]">
                        <span className="text-xs font-semibold text-[var(--foreground-muted)] flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${selectedOption ? 'bg-[#7C3AED]' : 'bg-slate-300 dark:bg-slate-600'}`} />
                            {selectedOption ? (
                                <>
                                    Selected: <code className="font-mono font-bold text-[var(--foreground)]">{selectedOption}</code>
                                </>
                            ) : (
                                'Pick a token to enable submission'
                            )}
                        </span>

                        {!isSubmitted ? (
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={!selectedOption || isPaused || isValidating}
                                className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#4F46E5] hover:from-[#6D28D9] hover:to-[#4338CA] text-white text-xs sm:text-[13px] font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25 transition-all cursor-pointer active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed disabled:shadow-none"
                            >
                                {isValidating ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                                Submit Answer
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleNext}
                                className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-gradient-to-r from-[#193D35] to-emerald-700 hover:from-[#13312A] hover:to-emerald-800 text-white text-xs sm:text-[13px] font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 transition-all cursor-pointer active:scale-[0.98]"
                            >
                                {challengeIdx + 1 < challenges.length ? 'Next Challenge' : 'Finish Round'}
                                <ArrowRight size={15} />
                            </button>
                        )}
                    </div>
                </motion.div>
            </AnimatePresence>
        </motion.div>
    );
};

export default MissingCodeEngine;
