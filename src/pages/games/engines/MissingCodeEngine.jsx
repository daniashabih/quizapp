import React, { useState, useEffect } from 'react';
import { HelpCircle, CheckCircle2, XCircle, ArrowRight, Loader2, Terminal, Check, RotateCcw } from 'lucide-react';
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

const CODE_TOKEN_REGEX = /(\/\/[^\n]*|#[^\n]*|--[^\n]*|`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b(?:async|await|function|const|let|var|return|import|from|export|default|for|in|if|else|elif|def|print|while|switch|case|break|class|public|private|protected|static|void|using|new|try|catch|finally|throw|true|false|null|undefined|SELECT|FROM|WHERE|GROUP|BY|HAVING|ORDER|ASC|DESC|LIMIT|JOIN|ON|AS|COUNT|SUM|AVG|INTO|VALUES|INSERT|UPDATE)\b|\b(?:Promise|Array|Object|Console|string|int|bool)\b|\b\d+(?:\.\d+)?\b)/g;

const KEYWORDS_SET = new Set([
    'async', 'await', 'function', 'const', 'let', 'var', 'return', 'import', 'from',
    'export', 'default', 'for', 'in', 'if', 'else', 'elif', 'def', 'print', 'while',
    'switch', 'case', 'break', 'class', 'public', 'private', 'protected', 'static',
    'void', 'using', 'new', 'try', 'catch', 'finally', 'throw', 'true', 'false',
    'null', 'undefined', 'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER',
    'ASC', 'DESC', 'LIMIT', 'JOIN', 'ON', 'AS', 'COUNT', 'SUM', 'AVG', 'INTO', 'VALUES',
    'INSERT', 'UPDATE',
]);

const TYPES_SET = new Set([
    'Promise', 'Array', 'Object', 'Console', 'string', 'int', 'bool',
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
        let className = 'text-[#E1E3E0]';
        if (token.startsWith('//') || token.startsWith('#') || token.startsWith('--')) {
            className = 'text-[#7EB7A0] italic';
        } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
            className = 'text-[#F4C983]';
        } else if (KEYWORDS_SET.has(token)) {
            className = 'text-[#99D3BA] font-semibold';
        } else if (TYPES_SET.has(token)) {
            className = 'text-[#8ECAE6]';
        } else if (/^\d/.test(token)) {
            className = 'text-[#F4C983]';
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

export const MissingCodeEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    technology,
    difficulty,
    workspaceMode = false,
    sidebarExtras = null
}) => {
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
    const fileLabel = EXTENSION_BY_LANG[techKey] || 'snippet.code';
    const progressPercent = challenges.length > 0 ? Math.round(((challengeIdx + 1) / challenges.length) * 100) : 100;
    const challengePoints = challenge.points || 200;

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

    const editorCard = (
        <div className="rounded-2xl bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] shadow-md overflow-hidden flex flex-col">
            {/* Dark Code Window */}
            <div className="bg-[#0C1512] text-[#E1E3E0] flex flex-col">
                <div className="px-4 py-3 bg-[#15221D] border-b border-[#15503E] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="flex items-center gap-1.5" aria-hidden="true">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#FFDAD6]" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[#F4C983]" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[#99D3BA]" />
                        </div>
                        <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0C1512]">
                            <Terminal size={13} className="text-[#99D3BA]" aria-hidden="true" />
                            <span className="font-mono text-xs text-[#E1E3E0]">{fileLabel}</span>
                            <span className="font-mono text-xs text-[#7EB7A0]">{techDisplay}</span>
                        </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#15503E] text-[#99D3BA] text-xs font-semibold">
                        <span>Select missing token</span>
                    </span>
                </div>

                {/* Code Lines */}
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

                {/* Verification Feedback Banner */}
                {isSubmitted && (
                    <div
                        className={`mx-5 mb-5 px-4 py-3 rounded-lg border flex flex-col gap-1 text-xs leading-relaxed ${
                            isCorrect
                                ? 'bg-[#15503E] text-white border-[#99D3BA]'
                                : 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]'
                        }`}
                    >
                        <div className="flex items-center gap-2 font-bold">
                            {isCorrect ? (
                                <CheckCircle2 size={18} className="text-[#99D3BA] shrink-0" />
                            ) : (
                                <XCircle size={18} className="text-[#BA1A1A] shrink-0" />
                            )}
                            <span>
                                {isCorrect
                                    ? `Correct! Syntax restored. +${challengePoints} pts earned.`
                                    : `Incorrect Token (Expected: ${challenge.blank || 'Specified keyword'})`}
                            </span>
                        </div>
                        <p className="pl-6 opacity-95">
                            {verificationResult?.explanation || challenge.explanation}
                        </p>
                    </div>
                )}
            </div>

            {/* Token Selection Grid */}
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

            {/* Editor Action Footer */}
            <footer className="px-5 py-4 bg-white dark:bg-[#191C1B] border-t border-[#C0C9C3] dark:border-[#404944] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#404944] dark:text-[#C0C9C3]">
                    {selectedOption ? (
                        <>
                            Selected: <code className="font-mono font-bold text-[#003224] dark:text-[#99D3BA]">{selectedOption}</code>
                        </>
                    ) : (
                        'Pick a token above to fill the blank'
                    )}
                </span>

                <div className="flex items-center gap-2.5 ml-auto">
                    {!isSubmitted && (
                        <button
                            type="button"
                            onClick={handleResetSelection}
                            disabled={!selectedOption || isValidating}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                            <RotateCcw size={13} aria-hidden="true" />
                            <span>Reset</span>
                        </button>
                    )}

                    {!isSubmitted ? (
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={!selectedOption || isPaused || isValidating}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#003224] hover:bg-[#0C4A38] text-white dark:bg-[#99D3BA] dark:text-[#003829] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                            {isValidating ? <Loader2 size={15} className="animate-spin" /> : <Check size={16} aria-hidden="true" />}
                            <span>Check Answer</span>
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleNext}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#003224] hover:bg-[#0C4A38] text-white dark:bg-[#99D3BA] dark:text-[#003829] text-xs font-semibold transition-colors cursor-pointer"
                        >
                            <span>{challengeIdx + 1 < challenges.length ? 'Next Challenge' : 'Finish Round'}</span>
                            <ArrowRight size={15} aria-hidden="true" />
                        </button>
                    )}
                </div>
            </footer>
        </div>
    );

    const briefCard = (
        <article className="p-6 rounded-2xl bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] shadow-xs flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-[#404944] dark:text-[#C0C9C3] tabular-nums font-semibold">
                        #{String(challengeIdx + 1).padStart(2, '0')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D0E8DC] dark:bg-[#364B42] text-[#152B22] dark:text-[#D0E8DC] text-xs font-semibold">
                        {techKey && techKey !== 'general' ? (
                            <TechIcon slug={techKey} className="w-3.5 h-3.5" />
                        ) : (
                            <HelpCircle size={12} />
                        )}
                        <span>{techDisplay}</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] text-xs font-semibold text-[#404944] dark:text-[#C0C9C3]">
                        {challenge.difficulty || difficulty || 'All Levels'}
                    </span>
                </div>

                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] font-mono text-xs text-[#003224] dark:text-[#99D3BA] tabular-nums font-semibold">
                    +{challengePoints} pts
                </span>
            </div>

            <header className="flex flex-col gap-1.5">
                <h2 className="text-xl sm:text-2xl font-display font-bold text-[#191C1B] dark:text-[#E1E3E0]">
                    {challenge.title}
                </h2>
                <p className="text-sm text-[#404944] dark:text-[#C0C9C3] leading-relaxed">
                    {challenge.description || 'Fill in the missing token to complete working code.'}
                </p>
            </header>

            <div className="pt-3 border-t border-[#C0C9C3] dark:border-[#404944] flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#404944] dark:text-[#C0C9C3]">
                        Challenge <span className="font-mono">{challengeIdx + 1} / {challenges.length}</span>
                    </span>
                    <span className="font-mono font-bold text-[#003224] dark:text-[#99D3BA]">
                        SCORE: {score} pts
                    </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#E7E9E5] dark:bg-[#282B29] overflow-hidden">
                    <div
                        className="h-full rounded-full bg-[#003224] dark:bg-[#99D3BA] transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            </div>
        </article>
    );

    if (workspaceMode) {
        return (
            <AnimatePresence mode="wait">
                <motion.div
                    key={challenge.id || challengeIdx}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full"
                >
                    <section className="lg:col-span-5 flex flex-col gap-4" aria-label="Challenge brief and guide">
                        {briefCard}
                        {sidebarExtras}
                    </section>
                    <section className="lg:col-span-7 flex flex-col" aria-label="Code editor">
                        {editorCard}
                    </section>
                </motion.div>
            </AnimatePresence>
        );
    }

    return (
        <div className="flex flex-col gap-4 max-w-3xl mx-auto w-full">
            {briefCard}
            {editorCard}
        </div>
    );
};

export default MissingCodeEngine;
