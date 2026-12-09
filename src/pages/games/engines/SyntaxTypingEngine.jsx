import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Braces } from 'lucide-react';
import gameAudio from '../../../utils/gameAudio';
import { getExtensionForTech } from '../utils/codeHighlighter';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

const ALL_SYMBOL_DRILLS = [
    {
        id: 'stx_js_1',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Beginner',
        title: 'Arrow Function & Return',
        syntax: 'const add = (a, b) => { return a + b; };'
    },
    {
        id: 'stx_js_2',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Intermediate',
        title: 'Logical Nullish Coalescing',
        syntax: 'const { id, tags = [] } = response?.data ?? {};'
    },
    {
        id: 'stx_react_1',
        technology: 'react',
        technologyName: 'React.js',
        difficulty: 'Beginner',
        title: 'React Destructured Props & State',
        syntax: 'const [state, setState] = useState<User | null>(null);'
    },
    {
        id: 'stx_react_2',
        technology: 'react',
        technologyName: 'React.js',
        difficulty: 'Intermediate',
        title: 'React Fragment & Dynamic Callback',
        syntax: '<>{items.map(({ id, name }) => <Card key={id} onClick={() => fn(id)} />)}</>'
    },
    {
        id: 'stx_py_1',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Beginner',
        title: 'Python Slicing & Comprehension',
        syntax: 'evens = [x**2 for x in data[::2] if x is not None]'
    },
    {
        id: 'stx_py_2',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Intermediate',
        title: 'Type Hinted Lambda & Dict Unpacking',
        syntax: 'merge = lambda a, b: {**a, **b, "ts": time.time()}'
    },
    {
        id: 'stx_php_1',
        technology: 'php',
        technologyName: 'PHP',
        difficulty: 'Beginner',
        title: 'PHP Array & Arrow Operator',
        syntax: '$user = $request->user()?->only(["id", "name"]);'
    },
    {
        id: 'stx_php_2',
        technology: 'php',
        technologyName: 'PHP',
        difficulty: 'Intermediate',
        title: 'Nullsafe Operator & Match Expression',
        syntax: '$status = match ($code) { 200, 201 => "OK", 404 => "NOT_FOUND", default => "ERR" };'
    },
    {
        id: 'stx_sql_1',
        technology: 'sql',
        technologyName: 'SQL',
        difficulty: 'Beginner',
        title: 'SQL Relational Filtering Syntax',
        syntax: 'SELECT * FROM users WHERE (age >= 18 AND status != "banned") LIMIT 10;'
    },
    {
        id: 'stx_sql_2',
        technology: 'mysql',
        technologyName: 'MySQL',
        difficulty: 'Intermediate',
        title: 'MySQL Conditional Aggregate',
        syntax: 'COUNT(CASE WHEN is_verified = 1 THEN 1 END) AS verified_total'
    },
    {
        id: 'stx_dart_1',
        technology: 'dart',
        technologyName: 'Dart',
        difficulty: 'Beginner',
        title: 'Dart Cascades & Named Parameters',
        syntax: 'final paint = Paint()..color = Colors.emerald..strokeWidth = 2.5;'
    },
    {
        id: 'stx_dart_2',
        technology: 'flutter',
        technologyName: 'Flutter',
        difficulty: 'Intermediate',
        title: 'Flutter Builder Pattern & Collection If',
        syntax: 'children: [if (isLoading) const CircularProgressIndicator() else const View()]'
    },
    {
        id: 'stx_html_1',
        technology: 'html',
        technologyName: 'HTML',
        difficulty: 'Beginner',
        title: 'HTML Tag & Data Attributes',
        syntax: '<meta name="viewport" content="width=device-width, initial-scale=1.0" />'
    },
    {
        id: 'stx_css_1',
        technology: 'css',
        technologyName: 'CSS',
        difficulty: 'Beginner',
        title: 'CSS Calc & Custom Properties',
        syntax: 'width: calc(100% - var(--sidebar-width, 240px));'
    },
    {
        id: 'stx_csharp_1',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Beginner',
        title: 'C# Record & Primary Constructor',
        syntax: 'public record UserDto(int Id, string Username, string Email);'
    },
    {
        id: 'stx_csharp_2',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Intermediate',
        title: 'C# Pattern Matching Switch Expression',
        syntax: 'string status = code switch { 200 => "OK", 404 => "Not Found", _ => "Error" };'
    },
    {
        id: 'stx_csharp_3',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Advanced',
        title: 'C# Async Generic Method with CancellationToken',
        syntax: 'public async Task<IReadOnlyList<T>> GetAsync<T>(CancellationToken ct = default);'
    },
    {
        id: 'stx_devops_1',
        technology: 'agile-devops',
        technologyName: 'Agile & DevOps',
        difficulty: 'Intermediate',
        title: 'CI/CD Matrix Workflow Expression',
        syntax: 'if: ${{ github.ref == "refs/heads/main" && needs.test.result == "success" }}'
    }
];

export const SyntaxTypingEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [drillIdx, setDrillIdx] = useState(0);
    const [typed, setTyped] = useState('');
    const [startTime, setStartTime] = useState(null);
    const [score, setScore] = useState(0);
    const [wpm, setWpm] = useState(0);
    const [accuracy, setAccuracy] = useState(100);
    const [isFinished, setIsFinished] = useState(false);

    const inputRef = useRef(null);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    const filteredDrills = useMemo(() => {
        const hasTech = technology && technology !== 'all';
        const hasDiff = difficulty && difficulty !== 'All Levels';
        const matched = ALL_SYMBOL_DRILLS.filter(d => {
            const techOk = !hasTech || d.technology.toLowerCase() === technology.toLowerCase();
            const diffOk = !hasDiff || d.difficulty.toLowerCase() === difficulty.toLowerCase();
            return techOk && diffOk;
        });
        if (matched.length > 0) return matched;
        if (hasTech) {
            const techOnly = ALL_SYMBOL_DRILLS.filter(d => d.technology.toLowerCase() === technology.toLowerCase());
            if (techOnly.length > 0) return techOnly;
        }
        return ALL_SYMBOL_DRILLS;
    }, [technology, difficulty]);

    const safeIdx = drillIdx < filteredDrills.length ? drillIdx : 0;
    const drill = filteredDrills[safeIdx] || ALL_SYMBOL_DRILLS[0];
    const target = drill.syntax;

    useEffect(() => {
        setTyped('');
        setStartTime(null);
        setWpm(0);
        setAccuracy(100);
        setIsFinished(false);
        if (inputRef.current) inputRef.current.focus();
    }, [safeIdx, technology, difficulty]);

    const resetDrill = () => {
        setTyped('');
        setStartTime(null);
        setWpm(0);
        setAccuracy(100);
        setIsFinished(false);
        inputRef.current?.focus();
    };

    const handleChange = (e) => {
        if (isFinished || isPaused) return;
        const val = e.target.value;

        if (!startTime && val.length > 0) {
            setStartTime(Date.now());
        }

        setTyped(val);

        let correctChars = 0;
        for (let i = 0; i < val.length; i++) {
            if (val[i] === target[i]) correctChars++;
        }
        const acc = val.length > 0 ? Math.round((correctChars / val.length) * 100) : 100;
        setAccuracy(acc);

        const elapsedMins = Math.max(0.01, (Date.now() - (startTime || Date.now())) / 60000);
        const liveWpm = Math.max(1, Math.round((val.length / 5) / elapsedMins));
        setWpm(liveWpm);

        if (val.length >= target.length) {
            setIsFinished(true);
            const points = 150;
            const newScore = score + points;
            setScore(newScore);
            gameAudio.playSuccess();

            if (onScoreUpdate) onScoreUpdate(newScore);
            if (onGameOver && safeIdx + 1 >= filteredDrills.length) {
                onGameOver({
                    score: newScore,
                    wpm: liveWpm,
                    accuracy: acc,
                    metadata: {
                        drillsCompleted: filteredDrills.length,
                        technology: drill.technology
                    }
                });
            }
        }
    };

    const progressPercent = target.length > 0 ? Math.min(100, Math.round((typed.length / target.length) * 100)) : 0;
    const fileLabel = getExtensionForTech(drill.technology, 'syntax.code');
    const symbolPreviewChips = Array.from(new Set(target.match(/[^a-zA-Z0-9\s]/g) || [])).slice(0, 10);

    const inputSlot = (
        <div className="px-5 py-4 bg-[#F8FAF6] dark:bg-[#141816] border-t border-[#C0C9C3] dark:border-[#404944] flex flex-col gap-3">
            {symbolPreviewChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#404944] dark:text-[#C0C9C3] mr-1">
                        Focus Symbols:
                    </span>
                    {symbolPreviewChips.map((sym, idx) => (
                        <kbd
                            key={`${sym}_${idx}`}
                            className="px-2 py-0.5 rounded bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] font-mono text-xs font-bold text-[#003224] dark:text-[#99D3BA]"
                        >
                            {sym}
                        </kbd>
                    ))}
                </div>
            )}
            <input
                ref={inputRef}
                type="text"
                value={typed}
                onChange={handleChange}
                disabled={isFinished || isPaused}
                aria-label="Syntax drill typing input"
                placeholder="Type the exact syntax expression here..."
                className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] text-sm font-mono text-[#191C1B] dark:text-[#E1E3E0] focus:outline-none focus:ring-2 focus:ring-[#003224] dark:focus:ring-[#99D3BA]"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
            />
        </div>
    );

    return (
        <GameLayout
            motionKey={drill.id || safeIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Syntax typing workspace"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={safeIdx + 1}
                    totalChallenges={filteredDrills.length}
                    technologySlug={drill.technology}
                    technologyName={drill.technologyName || 'Syntax Drill'}
                    difficulty={drill.difficulty || difficulty || 'All Levels'}
                    points={150}
                    title={drill.title}
                    description="Master developer symbols: braces, brackets, arrows, nullish operators, and punctuation."
                    progressLabel="Drill"
                    progressPercent={progressPercent}
                    score={score}
                    metrics={[
                        { label: 'Speed', value: `${wpm} WPM` },
                        { label: 'Accuracy', value: `${accuracy}%` },
                        { label: 'Length', value: `${typed.length}/${target.length}` }
                    ]}
                />
            }
        >
            <GameWorkspace
                fileName={fileLabel}
                techLabel={drill.technologyName || 'SYNTAX'}
                modeLabel="Symbol drill"
                headerIcon={Braces}
                onBodyClick={() => inputRef.current?.focus()}
                bodyClassName="cursor-text"
                controlsSlot={inputSlot}
                footerSlot={
                    <GameActionButtons
                        helperText={`Progress: ${typed.length} / ${target.length} characters`}
                        onReset={resetDrill}
                        resetLabel="Reset Drill"
                        onPrimary={isFinished && safeIdx + 1 < filteredDrills.length ? () => setDrillIdx(prev => prev + 1) : null}
                        primaryLabel="Next Drill"
                        isNextState={true}
                    />
                }
            >
                <div className="p-5 sm:p-6 font-mono text-sm sm:text-base leading-relaxed overflow-x-auto select-none min-h-[120px] flex items-center">
                    <pre className="whitespace-pre m-0">
                        {target.split('').map((char, i) => {
                            let color = 'text-[#7EB7A0]/65';
                            const isCurrent = i === typed.length;

                            if (i < typed.length) {
                                color = typed[i] === char
                                    ? 'text-[#99D3BA] bg-[#15503E] font-semibold rounded-[2px]'
                                    : 'text-[#FFDAD6] bg-[#93000A]/75 font-bold underline rounded-[2px]';
                            }

                            return (
                                <span
                                    key={i}
                                    className={`${color} ${isCurrent ? 'border-b-2 border-[#99D3BA] bg-[#15503E]/50' : ''}`}
                                >
                                    {char}
                                </span>
                            );
                        })}
                    </pre>
                </div>

                {isFinished && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="correct"
                            title="Punctuation & Syntax Perfect! (+150 pts)"
                            message={`Completed at ${wpm} WPM with ${accuracy}% accuracy.`}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default SyntaxTypingEngine;
