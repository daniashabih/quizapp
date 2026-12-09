import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Gauge } from 'lucide-react';
import gameAudio from '../../../utils/gameAudio';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

const ALL_PASSAGES = [
    {
        id: 'pass_gen_1',
        technology: 'general',
        technologyName: 'General',
        difficulty: 'Beginner',
        text: 'Clean code is simple, direct, and reads like well-crafted prose. Meaningful naming conventions and small single-responsibility functions make complex software architectures effortless to debug and maintain over time.'
    },
    {
        id: 'pass_js_1',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Intermediate',
        text: 'JavaScript manages asynchronous operations with a single-threaded event loop. Non-blocking I/O delegates network requests and timers to the browser background, processing resolved microtasks on the call stack.'
    },
    {
        id: 'pass_react_1',
        technology: 'react',
        technologyName: 'React.js',
        difficulty: 'Beginner',
        text: 'React builds user interfaces using declarative, reusable components. When state changes, React reconciles virtual DOM trees with fine-grained batching, updating only the minimal DOM nodes required.'
    },
    {
        id: 'pass_html_1',
        technology: 'html',
        technologyName: 'HTML',
        difficulty: 'Beginner',
        text: 'Semantic HTML provides structural meaning to web content beyond visual presentation. Using header, nav, main, article, and section landmarks enhances screen reader accessibility and search engine indexing.'
    },
    {
        id: 'pass_css_1',
        technology: 'css',
        technologyName: 'CSS',
        difficulty: 'Beginner',
        text: 'Modern CSS layout models like Flexbox and CSS Grid provide responsive, two-dimensional control over page alignment. CSS custom properties enable dynamic runtime theming without JavaScript dependencies.'
    },
    {
        id: 'pass_py_1',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Intermediate',
        text: 'Python emphasizes readability and developer productivity through expressive syntax. List comprehensions, generators, and context managers allow concise data manipulation while adhering to PEP 8 standards.'
    },
    {
        id: 'pass_php_1',
        technology: 'php',
        technologyName: 'PHP',
        difficulty: 'Intermediate',
        text: 'PHP powers dynamic web applications with robust server-side processing. Modern PHP 8 introduces typed properties, match expressions, attributes, and JIT compilation for high performance web backends.'
    },
    {
        id: 'pass_laravel_1',
        technology: 'laravel',
        technologyName: 'Laravel',
        difficulty: 'Intermediate',
        text: 'Laravel provides an elegant MVC framework with expressive Eloquent ORM, database migrations, Blade templating, and Artisan CLI commands, streamlining web development from prototype to production scale.'
    },
    {
        id: 'pass_sql_1',
        technology: 'sql',
        technologyName: 'SQL',
        difficulty: 'Beginner',
        text: 'Structured Query Language forms the bedrock of relational databases. Declarative SELECT queries with INNER JOINs, GROUP BY aggregations, and indexed lookups efficiently extract insights from massive datasets.'
    },
    {
        id: 'pass_mysql_1',
        technology: 'mysql',
        technologyName: 'MySQL',
        difficulty: 'Intermediate',
        text: 'MySQL delivers ACID-compliant transactions through its InnoDB storage engine. Foreign key constraints, B-tree indexes, and connection pooling ensure data integrity under concurrent production workloads.'
    },
    {
        id: 'pass_mongo_1',
        technology: 'mongodb',
        technologyName: 'MongoDB',
        difficulty: 'Intermediate',
        text: 'MongoDB stores semi-structured documents in flexible BSON format. Rich aggregation pipelines match, group, project, and sort documents across distributed replica sets with horizontal sharding.'
    },
    {
        id: 'pass_flutter_1',
        technology: 'flutter',
        technologyName: 'Flutter',
        difficulty: 'Beginner',
        text: "Flutter compiles directly to native ARM and x86 machine code using Google's Dart language. Its layered widget tree controls every pixel on screen, delivering identical 120 FPS animations across mobile and web."
    },
    {
        id: 'pass_dart_1',
        technology: 'dart',
        technologyName: 'Dart',
        difficulty: 'Intermediate',
        text: 'Dart features sound null safety, pattern matching, async-await futures, and isolates for concurrency. Its ahead-of-time compiler generates optimized native code while JIT compilation powers instant hot reload.'
    },
    {
        id: 'pass_dsa_1',
        technology: 'dsa',
        technologyName: 'Data Structures & Algorithms',
        difficulty: 'Advanced',
        text: 'Algorithmic time complexity measures asymptotic growth rates using Big-O notation. Selecting balanced search trees, heaps, or hash tables optimizes critical path lookups from quadratic to logarithmic time.'
    },
    {
        id: 'pass_csharp_1',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Beginner',
        text: 'C# is a modern, object-oriented, type-safe programming language developed by Microsoft for .NET. Strongly typed variables, memory safety via garbage collection, and expressive string interpolation empower developers to build performant desktop and cloud applications.'
    },
    {
        id: 'pass_csharp_2',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Intermediate',
        text: 'In C#, encapsulation and polymorphism govern clean domain design. Auto-implemented properties with private setters protect internal object state, while interfaces define testable contracts that decouple service implementations from client controllers.'
    },
    {
        id: 'pass_csharp_3',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Advanced',
        text: 'Asynchronous programming in C# utilizes the Task-based Asynchronous Pattern with async and await. Non-blocking I/O operations release thread pool workers back to the runtime, maximizing throughput in high-concurrency web APIs and microservices.'
    },
    {
        id: 'pass_devops_1',
        technology: 'agile-devops',
        technologyName: 'Agile & DevOps',
        difficulty: 'Intermediate',
        text: 'Continuous integration and automated deployment pipelines validate pull requests with unit tests, static analysis, and container builds before promoting releases safely to production clusters.'
    }
];

export const SpeedTypingEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [passageIdx, setPassageIdx] = useState(0);
    const [typed, setTyped] = useState('');
    const [startTime, setStartTime] = useState(null);
    const [wpm, setWpm] = useState(0);
    const [cpm, setCpm] = useState(0);
    const [accuracy, setAccuracy] = useState(100);
    const [score, setScore] = useState(0);
    const [isFinished, setIsFinished] = useState(false);

    const inputRef = useRef(null);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    const filteredPassages = useMemo(() => {
        const hasTech = technology && technology !== 'all';
        const hasDiff = difficulty && difficulty !== 'All Levels';

        const matched = ALL_PASSAGES.filter(p => {
            const techOk = !hasTech || p.technology.toLowerCase() === technology.toLowerCase();
            const diffOk = !hasDiff || p.difficulty.toLowerCase() === difficulty.toLowerCase();
            return techOk && diffOk;
        });
        if (matched.length > 0) return matched;

        if (hasTech) {
            const techOnly = ALL_PASSAGES.filter(p => p.technology.toLowerCase() === technology.toLowerCase());
            if (techOnly.length > 0) return techOnly;
        }
        return ALL_PASSAGES;
    }, [technology, difficulty]);

    const safeIdx = passageIdx < filteredPassages.length ? passageIdx : 0;
    const currentItem = filteredPassages[safeIdx] || ALL_PASSAGES[0];
    const passage = currentItem.text;

    useEffect(() => {
        setTyped('');
        setStartTime(null);
        setWpm(0);
        setCpm(0);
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
                setCpm(Math.round(typed.length / elapsedMins));
            }
        }, 300);

        return () => clearInterval(interval);
    }, [startTime, typed, isFinished, isPaused]);

    const resetPassage = () => {
        setTyped('');
        setStartTime(null);
        setWpm(0);
        setCpm(0);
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
            if (val[i] === passage[i]) correctChars++;
        }
        const acc = val.length > 0 ? Math.round((correctChars / val.length) * 100) : 100;
        setAccuracy(acc);

        if (val.length >= passage.length) {
            setIsFinished(true);
            const elapsedMins = Math.max(0.01, (Date.now() - (startTime || Date.now())) / 60000);
            const wordsCount = passage.split(/\s+/).length;
            const finalWpm = Math.max(1, Math.round(wordsCount / elapsedMins));
            const finalCpm = Math.round(passage.length / elapsedMins);
            const finalScore = Math.round(finalWpm * 10 * (acc / 100));

            setWpm(finalWpm);
            setCpm(finalCpm);
            setScore(finalScore);
            gameAudio.playSuccess();
            if (onScoreUpdate) onScoreUpdate(finalScore);
            if (onGameOver) {
                onGameOver({
                    score: finalScore,
                    wpm: finalWpm,
                    accuracy: acc,
                    metadata: {
                        technology: currentItem.technology,
                        cpm: finalCpm,
                        durationSeconds: Math.round(elapsedMins * 60)
                    }
                });
            }
        }
    };

    const progressPercent = passage.length > 0 ? Math.min(100, Math.round((typed.length / passage.length) * 100)) : 0;

    const inputBarSlot = (
        <div className="px-5 py-4 bg-[#F8FAF6] dark:bg-[#141816] border-t border-[#C0C9C3] dark:border-[#404944]">
            <input
                ref={inputRef}
                type="text"
                value={typed}
                onChange={handleChange}
                disabled={isFinished || isPaused}
                aria-label="Speed typing input"
                placeholder="Click the passage or start typing here..."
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
            motionKey={currentItem.id || safeIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Speed typing workspace"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={safeIdx + 1}
                    totalChallenges={filteredPassages.length}
                    technologySlug={currentItem.technology}
                    technologyName={currentItem.technologyName || 'Tech'}
                    difficulty={currentItem.difficulty || difficulty || 'All Levels'}
                    points={null}
                    title="Speed Typing Challenge"
                    description="Type the technical passage accurately to benchmark your live WPM, CPM, and typing precision."
                    progressLabel="Passage"
                    progressPercent={progressPercent}
                    score={score}
                    scoreLabel={`${typed.length} / ${passage.length} chars`}
                    metrics={[
                        { label: 'Speed', value: `${wpm} WPM` },
                        { label: 'Accuracy', value: `${accuracy}%` },
                        { label: 'CPM', value: cpm }
                    ]}
                />
            }
        >
            <GameWorkspace
                fileName="passage.txt"
                techLabel={currentItem.technologyName || 'PROSE'}
                modeLabel="Live WPM benchmark"
                headerIcon={Gauge}
                onBodyClick={() => inputRef.current?.focus()}
                bodyClassName="cursor-text"
                controlsSlot={inputBarSlot}
                footerSlot={
                    <GameActionButtons
                        helperText={`Progress: ${typed.length} / ${passage.length} characters (${progressPercent}%)`}
                        onReset={resetPassage}
                        resetLabel="Restart Passage"
                        onPrimary={isFinished && safeIdx + 1 < filteredPassages.length ? () => setPassageIdx(prev => prev + 1) : null}
                        primaryLabel="Next Passage"
                        isNextState={true}
                    />
                }
            >
                <div className="p-5 sm:p-6 font-mono text-sm sm:text-base leading-relaxed tracking-wide select-none min-h-[160px]">
                    {passage.split('').map((char, i) => {
                        let color = 'text-[#7EB7A0]/65';
                        const isCurrent = i === typed.length;

                        if (i < typed.length) {
                            color = typed[i] === char
                                ? 'text-[#99D3BA] bg-[#15503E] font-semibold rounded-[2px]'
                                : 'text-[#FFDAD6] bg-[#93000A]/70 font-bold underline rounded-[2px]';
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
                </div>

                {isFinished && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="correct"
                            title={`Passage Completed! (+${score} pts)`}
                            message={`Final Speed: ${wpm} WPM · Accuracy: ${accuracy}% · CPM: ${cpm}`}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default SpeedTypingEngine;
