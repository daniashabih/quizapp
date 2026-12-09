import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Keyboard } from 'lucide-react';
import gameAudio from '../../../utils/gameAudio';
import { getExtensionForTech } from '../utils/codeHighlighter';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

const ALL_CODE_SNIPPETS = [
    {
        id: 'ct_js_1',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Beginner',
        language: 'javascript',
        title: 'Binary Search Function',
        code: `function binarySearch(arr, target) {\n    let low = 0, high = arr.length - 1;\n    while (low <= high) {\n        const mid = Math.floor((low + high) / 2);\n        if (arr[mid] === target) return mid;\n        if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}`
    },
    {
        id: 'ct_py_1',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Intermediate',
        language: 'python',
        title: 'Python Decorator Wrapper',
        code: `import time\nfrom functools import wraps\n\ndef time_it(func):\n    @wraps(func)\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        result = func(*args, **kwargs)\n        duration = time.perf_counter() - start\n        print(f"Elapsed: {duration:.4f}s")\n        return result\n    return wrapper`
    },
    {
        id: 'ct_sql_1',
        technology: 'sql',
        technologyName: 'SQL',
        difficulty: 'Intermediate',
        language: 'sql',
        title: 'Aggregated Revenue Query',
        code: `SELECT department, SUM(amount) AS total_revenue\nFROM sales\nWHERE transaction_date >= '2026-01-01'\nGROUP BY department\nHAVING SUM(amount) > 10000\nORDER BY total_revenue DESC;`
    },
    {
        id: 'ct_mysql_1',
        technology: 'mysql',
        technologyName: 'MySQL',
        difficulty: 'Beginner',
        language: 'sql',
        title: 'User Authentication Query',
        code: `SELECT id, username, email, role\nFROM users\nWHERE email = 'dev@hangbug.com'\n  AND is_active = 1\nLIMIT 1;`
    },
    {
        id: 'ct_react_1',
        technology: 'react',
        technologyName: 'React.js',
        difficulty: 'Beginner',
        language: 'javascript',
        title: 'React Custom Fetch Hook',
        code: `import { useState, useEffect } from 'react';\n\nexport function useFetch(url) {\n    const [data, setData] = useState(null);\n    useEffect(() => {\n        let isMounted = true;\n        fetch(url)\n            .then(res => res.json())\n            .then(json => { if (isMounted) setData(json); });\n        return () => { isMounted = false; };\n    }, [url]);\n    return data;\n}`
    },
    {
        id: 'ct_html_1',
        technology: 'html',
        technologyName: 'HTML',
        difficulty: 'Beginner',
        language: 'html',
        title: 'Semantic Article Markup',
        code: `<article class="post-card">\n  <header>\n    <h2>Mastering Web Dev</h2>\n    <time datetime="2026-11-03">Nov 2026</time>\n  </header>\n  <p>Practice writing semantic accessible HTML5.</p>\n</article>`
    },
    {
        id: 'ct_css_1',
        technology: 'css',
        technologyName: 'CSS',
        difficulty: 'Beginner',
        language: 'css',
        title: 'Centering Flexbox Container',
        code: `.container {\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    min-height: 100vh;\n    gap: 1.5rem;\n}`
    },
    {
        id: 'ct_php_1',
        technology: 'php',
        technologyName: 'PHP',
        difficulty: 'Beginner',
        language: 'php',
        title: 'PHP PDO Prepared Statement',
        code: `<?php\n$stmt = $pdo->prepare('SELECT id, name FROM users WHERE email = :email');\n$stmt->execute(['email' => $email]);\n$user = $stmt->fetch();\nif ($user && password_verify($password, $user['password'])) {\n    session_start();\n}`
    },
    {
        id: 'ct_laravel_1',
        technology: 'laravel',
        technologyName: 'Laravel',
        difficulty: 'Intermediate',
        language: 'php',
        title: 'Laravel Eloquent Query Scope',
        code: `class User extends Authenticatable\n{\n    public function scopeActive($query)\n    {\n        return $query->where('is_active', true)\n                     ->whereNotNull('email_verified_at');\n    }\n}`
    },
    {
        id: 'ct_flutter_1',
        technology: 'flutter',
        technologyName: 'Flutter',
        difficulty: 'Beginner',
        language: 'dart',
        title: 'Flutter Stateless Card Widget',
        code: `class TechBadge extends StatelessWidget {\n  final String label;\n  const TechBadge({super.key, required this.label});\n\n  @override\n  Widget build(BuildContext context) {\n    return Container(\n      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),\n      child: Text(label),\n    );\n  }\n}`
    },
    {
        id: 'ct_dart_1',
        technology: 'dart',
        technologyName: 'Dart',
        difficulty: 'Intermediate',
        language: 'dart',
        title: 'Dart Stream Transformer',
        code: `Stream<int> countStream(int max) async* {\n  for (int i = 1; i <= max; i++) {\n    await Future.delayed(const Duration(milliseconds: 100));\n    yield i;\n  }\n}`
    },
    {
        id: 'ct_node_1',
        technology: 'nodejs',
        technologyName: 'Node.js',
        difficulty: 'Beginner',
        language: 'javascript',
        title: 'Node HTTP Stream Response',
        code: `import { createReadStream } from 'node:fs';\nimport { createServer } from 'node:http';\n\nconst server = createServer((req, res) => {\n    res.writeHead(200, { 'Content-Type': 'text/plain' });\n    createReadStream('file.txt').pipe(res);\n});\nserver.listen(3000);`
    },
    {
        id: 'ct_mongo_1',
        technology: 'mongodb',
        technologyName: 'MongoDB',
        difficulty: 'Intermediate',
        language: 'javascript',
        title: 'MongoDB Aggregation Pipeline',
        code: `db.orders.aggregate([\n  { $match: { status: 'completed' } },\n  { $group: { _id: '$customerId', totalSpent: { $sum: '$amount' } } },\n  { $sort: { totalSpent: -1 } },\n  { $limit: 10 }\n]);`
    },
    {
        id: 'ct_csharp_1',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Beginner',
        language: 'csharp',
        title: 'C# Binary Search Algorithm',
        code: `public static int BinarySearch(int[] arr, int target)\n{\n    int low = 0, high = arr.Length - 1;\n    while (low <= high)\n    {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}`
    },
    {
        id: 'ct_csharp_2',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Intermediate',
        language: 'csharp',
        title: 'C# Generic Thread-Safe Cache',
        code: `public class MemoryCache<TKey, TValue> where TKey : notnull\n{\n    private readonly Dictionary<TKey, TValue> _store = new();\n    private readonly object _lock = new();\n\n    public void Set(TKey key, TValue value)\n    {\n        lock (_lock) { _store[key] = value; }\n    }\n}`
    },
    {
        id: 'ct_csharp_3',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Advanced',
        language: 'csharp',
        title: 'C# Asynchronous Generic Repository',
        code: `public interface IRepository<T> where T : class\n{\n    Task<T?> GetByIdAsync(int id, CancellationToken ct = default);\n    Task AddAsync(T entity, CancellationToken ct = default);\n    Task<IReadOnlyList<T>> ListAsync(Expression<Func<T, bool>> predicate);\n}`
    }
];

export const CodeTypingEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [snippetIdx, setSnippetIdx] = useState(0);
    const [typed, setTyped] = useState('');
    const [startTime, setStartTime] = useState(null);
    const [wpm, setWpm] = useState(0);
    const [accuracy, setAccuracy] = useState(100);
    const [score, setScore] = useState(0);
    const [isFinished, setIsFinished] = useState(false);

    const inputRef = useRef(null);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    const filteredSnippets = useMemo(() => {
        const hasTech = technology && technology !== 'all';
        const hasDiff = difficulty && difficulty !== 'All Levels';
        const matched = ALL_CODE_SNIPPETS.filter(s => {
            const techOk = !hasTech || s.technology.toLowerCase() === technology.toLowerCase();
            const diffOk = !hasDiff || s.difficulty.toLowerCase() === difficulty.toLowerCase();
            return techOk && diffOk;
        });
        if (matched.length > 0) return matched;
        if (hasTech) {
            const techOnly = ALL_CODE_SNIPPETS.filter(s => s.technology.toLowerCase() === technology.toLowerCase());
            if (techOnly.length > 0) return techOnly;
        }
        return ALL_CODE_SNIPPETS;
    }, [technology, difficulty]);

    const safeIdx = snippetIdx < filteredSnippets.length ? snippetIdx : 0;
    const currentSnippet = filteredSnippets[safeIdx] || ALL_CODE_SNIPPETS[0];
    const targetCode = currentSnippet.code;

    useEffect(() => {
        setTyped('');
        setStartTime(null);
        setWpm(0);
        setAccuracy(100);
        setIsFinished(false);
        if (inputRef.current) inputRef.current.focus();
    }, [safeIdx, technology, difficulty]);

    useEffect(() => {
        if (!startTime || isFinished || isPaused) return;

        const interval = setInterval(() => {
            const elapsedMins = (Date.now() - startTime) / 60000;
            if (elapsedMins > 0) {
                const wordsTyped = typed.trim().split(/\s+/).filter(Boolean).length;
                setWpm(Math.round(wordsTyped / elapsedMins));
            }
        }, 300);

        return () => clearInterval(interval);
    }, [startTime, typed, isFinished, isPaused]);

    const applyValue = (val) => {
        if (isFinished || isPaused) return;
        if (!startTime && val.length > 0) {
            setStartTime(Date.now());
        }
        setTyped(val);

        let correctCount = 0;
        for (let i = 0; i < val.length; i++) {
            if (val[i] === targetCode[i]) correctCount++;
        }
        const acc = val.length > 0 ? Math.round((correctCount / val.length) * 100) : 100;
        setAccuracy(acc);

        if (val.length >= targetCode.length) {
            setIsFinished(true);
            const elapsedMins = Math.max(0.01, (Date.now() - (startTime || Date.now())) / 60000);
            const wordsCount = targetCode.split(/\s+/).length;
            const finalWpm = Math.max(1, Math.round(wordsCount / elapsedMins));
            const finalScore = Math.round(finalWpm * 15 * (acc / 100));

            setWpm(finalWpm);
            setScore(finalScore);
            gameAudio.playSuccess();
            if (onScoreUpdate) onScoreUpdate(finalScore);
            if (onGameOver) {
                onGameOver({
                    score: finalScore,
                    wpm: finalWpm,
                    accuracy: acc,
                    metadata: {
                        technology: currentSnippet.technology,
                        language: currentSnippet.language,
                        characters: targetCode.length
                    }
                });
            }
        }
    };

    const handleKeyDown = (e) => {
        if (isFinished || isPaused) return;
        if (e.key === 'Tab') {
            e.preventDefault();
            const remaining = targetCode.slice(typed.length);
            const spacesMatch = remaining.match(/^ +/);
            const indent = spacesMatch ? spacesMatch[0] : '    ';
            applyValue(typed + indent);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const remaining = targetCode.slice(typed.length);
            const newlineIndent = remaining.match(/^\n( *)/);
            const addition = newlineIndent ? `\n${newlineIndent[1]}` : '\n';
            applyValue(typed + addition);
        }
    };

    const resetSnippet = () => {
        setTyped('');
        setStartTime(null);
        setWpm(0);
        setAccuracy(100);
        setIsFinished(false);
        inputRef.current?.focus();
    };

    const fileLabel = getExtensionForTech(currentSnippet.technology || currentSnippet.language, 'snippet.code');
    const progressPercent = targetCode.length > 0 ? Math.min(100, Math.round((typed.length / targetCode.length) * 100)) : 0;

    return (
        <GameLayout
            motionKey={currentSnippet.id || safeIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Code typing editor"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={safeIdx + 1}
                    totalChallenges={filteredSnippets.length}
                    technologySlug={currentSnippet.technology}
                    technologyName={currentSnippet.technologyName || currentSnippet.language}
                    difficulty={currentSnippet.difficulty || difficulty || 'All Levels'}
                    points={null}
                    title={currentSnippet.title}
                    description="Click inside the code window and type the snippet character-for-character. Press Tab or Enter for smart indentation."
                    progressLabel="Snippet"
                    progressPercent={progressPercent}
                    score={score}
                    scoreLabel={`${typed.length} / ${targetCode.length} chars`}
                    metrics={[
                        { label: 'Speed', value: `${wpm} WPM` },
                        { label: 'Accuracy', value: `${accuracy}%` },
                        { label: 'Progress', value: `${progressPercent}%` }
                    ]}
                />
            }
        >
            <GameWorkspace
                fileName={fileLabel}
                techLabel={currentSnippet.technologyName || currentSnippet.language}
                modeLabel="Click code & type"
                headerIcon={Keyboard}
                onBodyClick={() => inputRef.current?.focus()}
                bodyClassName="cursor-text relative"
                controlsSlot={
                    <div className="px-5 py-3 bg-[#F8FAF6] dark:bg-[#141816] border-t border-[#C0C9C3] dark:border-[#404944] text-xs text-[#404944] dark:text-[#C0C9C3] flex items-center justify-between gap-2">
                        <span>Click the dark editor above and type directly (Tab &amp; Enter supported).</span>
                        <span className="font-mono font-bold text-[#003224] dark:text-[#99D3BA] shrink-0">
                            {wpm} WPM · {accuracy}%
                        </span>
                    </div>
                }
                footerSlot={
                    <GameActionButtons
                        helperText={`${typed.length} / ${targetCode.length} characters`}
                        onReset={resetSnippet}
                        resetLabel="Reset Snippet"
                        onPrimary={isFinished && safeIdx + 1 < filteredSnippets.length ? () => setSnippetIdx(prev => prev + 1) : null}
                        primaryLabel="Next Snippet"
                        isNextState={true}
                    />
                }
            >
                <div className="p-5 font-mono text-xs sm:text-sm leading-6 overflow-x-auto select-none min-h-[200px]">
                    <pre className="whitespace-pre m-0">
                        {targetCode.split('').map((char, i) => {
                            let color = 'text-[#7EB7A0]/60';
                            const isCurrent = i === typed.length;

                            if (i < typed.length) {
                                color = typed[i] === char
                                    ? 'text-[#99D3BA] font-bold'
                                    : 'text-[#FFDAD6] bg-[#93000A]/75 font-bold underline';
                            }

                            return (
                                <span
                                    key={i}
                                    className={`${color} ${isCurrent ? 'border-b-2 border-[#99D3BA] bg-[#15503E]' : ''}`}
                                >
                                    {char === '\n' && isCurrent ? '↵\n' : char}
                                </span>
                            );
                        })}
                    </pre>
                </div>

                <textarea
                    ref={inputRef}
                    value={typed}
                    onChange={(e) => applyValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isFinished || isPaused}
                    rows={1}
                    aria-label="Code typing hidden input"
                    className="opacity-0 absolute inset-0 w-full h-full cursor-text resize-none"
                    autoCapitalize="none"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck="false"
                />

                {isFinished && (
                    <div className="px-5 pb-5 relative z-10">
                        <GameFeedback
                            status="correct"
                            title={`Snippet Completed! (+${score} pts)`}
                            message={`Typed at ${wpm} WPM with ${accuracy}% accuracy.`}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default CodeTypingEngine;
