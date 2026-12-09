import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CloudRain, Heart, Trophy } from 'lucide-react';
import gameAudio from '../../../utils/gameAudio';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameActionButtons
} from '../components/ui';

const TECH_WORDS_POOL = {
    javascript: ['async', 'await', 'const', 'closure', 'promise', 'resolve', 'reject', 'hoist', 'prototype', 'spread', 'currying', 'debounce'],
    python: ['lambda', 'yield', 'generator', 'decorator', 'tuple', 'dunder', 'comprehension', 'slice', 'import', 'finally', 'assert', 'context'],
    csharp: ['namespace', 'interface', 'override', 'sealed', 'record', 'async', 'await', 'linq', 'delegate', 'nullable', 'struct', 'generics'],
    react: ['usestate', 'useeffect', 'usememo', 'useref', 'fragment', 'suspense', 'portal', 'props', 'render', 'context', 'reducer', 'hydrate'],
    sql: ['select', 'where', 'having', 'groupby', 'orderby', 'innerjoin', 'leftjoin', 'primary', 'foreign', 'cascade', 'index', 'distinct'],
    flutter: ['widget', 'stateful', 'stateless', 'scaffold', 'listview', 'future', 'stream', 'context', 'navigator', 'pubspec', 'build', 'container'],
    'agile-devops': ['scrum', 'sprint', 'kanban', 'backlog', 'pipeline', 'docker', 'deploy', 'rollback', 'canary', 'cluster', 'monitor', 'release']
};

const DEFAULT_WORDS_POOL = [
    'async', 'await', 'const', 'let', 'var', 'class',
    'import', 'export', 'return', 'yield', 'lambda',
    'boolean', 'number', 'string', 'symbol', 'bigint',
    'promise', 'resolve', 'reject', 'closure', 'hoist',
    'prototype', 'iterator', 'generator', 'mutation',
    'function', 'callback', 'handler', 'listener', 'stream',
    'database', 'primary', 'foreign', 'relation', 'index'
];

export const WordRainEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [fallingWords, setFallingWords] = useState([]);
    const [typed, setTyped] = useState('');
    const [score, setScore] = useState(0);
    const [wordsCleared, setWordsCleared] = useState(0);
    const [lives, setLives] = useState(3);
    const [isGameOver, setIsGameOver] = useState(false);
    const [missedCount, setMissedCount] = useState(0);

    const inputRef = useRef(null);
    const lastSpawnRef = useRef(0);
    const scoreRef = useRef(0);
    const missedRef = useRef(0);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    useEffect(() => {
        scoreRef.current = score;
    }, [score]);

    useEffect(() => {
        missedRef.current = missedCount;
    }, [missedCount]);

    const wordsPool = useMemo(() => {
        if (technology && technology !== 'all' && TECH_WORDS_POOL[technology.toLowerCase()]) {
            return TECH_WORDS_POOL[technology.toLowerCase()];
        }
        return DEFAULT_WORDS_POOL;
    }, [technology]);

    const speedSettings = useMemo(() => {
        const diff = String(difficulty || 'All Levels').toLowerCase();
        if (diff === 'beginner') return { spawnMs: 2500, baseSpeed: 0.55, variance: 0.35 };
        if (diff === 'advanced') return { spawnMs: 1650, baseSpeed: 1.15, variance: 0.55 };
        return { spawnMs: 2100, baseSpeed: 0.8, variance: 0.45 };
    }, [difficulty]);

    useEffect(() => {
        lastSpawnRef.current = Date.now();
    }, []);

    useEffect(() => {
        if (isPaused || isGameOver) return;

        const loop = setInterval(() => {
            const now = Date.now();

            if (now - lastSpawnRef.current > speedSettings.spawnMs) {
                lastSpawnRef.current = now;
                const randomWord = wordsPool[Math.floor(Math.random() * wordsPool.length)];
                const randomLeft = 8 + Math.random() * 72;

                setFallingWords(prev => [
                    ...prev,
                    {
                        id: `${now}_${Math.random()}`,
                        text: randomWord,
                        x: randomLeft,
                        y: 0,
                        speed: speedSettings.baseSpeed + Math.random() * speedSettings.variance
                    }
                ]);
            }

            setFallingWords(prev => {
                const nextWords = [];
                let lostLives = 0;

                prev.forEach(w => {
                    const nextY = w.y + w.speed;
                    if (nextY >= 86) {
                        lostLives++;
                    } else {
                        nextWords.push({ ...w, y: nextY });
                    }
                });

                if (lostLives > 0) {
                    const updatedMissed = missedRef.current + lostLives;
                    setMissedCount(updatedMissed);
                    gameAudio.playError();
                    setLives(l => {
                        const newLives = l - lostLives;
                        if (newLives <= 0) {
                            setIsGameOver(true);
                            gameAudio.playGameOver();
                            if (onGameOver) {
                                onGameOver({
                                    score: scoreRef.current,
                                    accuracy: Math.max(10, Math.round((wordsCleared / Math.max(1, wordsCleared + updatedMissed)) * 100)),
                                    metadata: { missedCount: updatedMissed, wordsCleared, technology }
                                });
                            }
                            return 0;
                        }
                        return newLives;
                    });
                }

                return nextWords;
            });
        }, 50);

        return () => clearInterval(loop);
    }, [isPaused, isGameOver, onGameOver, speedSettings, wordsPool, wordsCleared, technology]);

    const handleChange = (e) => {
        if (isPaused || isGameOver) return;
        const val = e.target.value.toLowerCase().trim();
        setTyped(val);

        const matchIdx = fallingWords.findIndex(w => w.text === val);
        if (matchIdx !== -1) {
            const matchedWord = fallingWords[matchIdx];
            setFallingWords(prev => prev.filter((_, idx) => idx !== matchIdx));
            setTyped('');
            setWordsCleared(c => c + 1);
            gameAudio.playSuccess();

            const points = 100 + Math.round(100 - (matchedWord?.y || 0));
            setScore(prev => {
                const newScore = prev + points;
                if (onScoreUpdate) onScoreUpdate(newScore);
                return newScore;
            });
        }
    };

    const handleRestart = () => {
        setFallingWords([]);
        setTyped('');
        setScore(0);
        setWordsCleared(0);
        setLives(3);
        setMissedCount(0);
        setIsGameOver(false);
        lastSpawnRef.current = Date.now();
        if (onScoreUpdate) onScoreUpdate(0);
        if (inputRef.current) inputRef.current.focus();
    };

    const techKey = technology && technology !== 'all' ? technology.toLowerCase() : 'general';
    const techDisplay = technology && technology !== 'all' ? technology.toUpperCase() : 'Keywords';
    const accuracyPct = wordsCleared + missedCount > 0
        ? Math.round((wordsCleared / (wordsCleared + missedCount)) * 100)
        : 100;

    const livesBadge = (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
            {[1, 2, 3].map(h => (
                <Heart
                    key={h}
                    size={12}
                    className={h <= lives ? 'text-[#BA1A1A] fill-[#BA1A1A]' : 'text-[#C0C9C3] dark:text-[#404944]'}
                />
            ))}
        </span>
    );

    const inputSlot = (
        <div className="px-5 py-4 bg-[#F8FAF6] dark:bg-[#141816] border-t border-[#C0C9C3] dark:border-[#404944]">
            <input
                ref={inputRef}
                type="text"
                value={typed}
                onChange={handleChange}
                disabled={isGameOver || isPaused}
                aria-label="Type falling keyword"
                placeholder="Type any falling keyword to clear it..."
                className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] text-center text-sm font-mono text-[#191C1B] dark:text-[#E1E3E0] focus:outline-none focus:ring-2 focus:ring-[#003224] dark:focus:ring-[#99D3BA]"
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                autoFocus
            />
        </div>
    );

    return (
        <GameLayout
            motionKey={`${techKey}_${difficulty}`}
            sidebarExtras={sidebarExtras}
            ariaLabel="Word rain arcade workspace"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={wordsCleared}
                    totalChallenges={Math.max(10, wordsCleared + 3)}
                    technologySlug={techKey}
                    technologyName={techDisplay}
                    difficulty={difficulty || 'All Levels'}
                    points={100}
                    statusBadge={livesBadge}
                    title="Word Rain Arcade"
                    description="Programming keywords rain down from above—type them accurately before they cross the danger line!"
                    progressLabel="Words Cleared"
                    progressPercent={Math.min(100, wordsCleared * 10)}
                    score={score}
                    metrics={[
                        { label: 'Cleared', value: wordsCleared },
                        { label: 'Missed', value: missedCount, valueClassName: missedCount > 0 ? 'text-[#BA1A1A] dark:text-[#FFB4AB]' : undefined },
                        { label: 'Accuracy', value: `${accuracyPct}%` }
                    ]}
                />
            }
        >
            <GameWorkspace
                fileName="word_rain.sh"
                techLabel={techDisplay}
                modeLabel={`${lives} ${lives === 1 ? 'life' : 'lives'} left`}
                headerIcon={CloudRain}
                onBodyClick={() => inputRef.current?.focus()}
                bodyClassName="cursor-text"
                controlsSlot={inputSlot}
                footerSlot={
                    <GameActionButtons
                        helperText={`Active words in sky: ${fallingWords.length} · ${wordsCleared} cleared`}
                        onReset={handleRestart}
                        resetLabel="Restart Rain"
                    />
                }
            >
                <div className="relative h-72 sm:h-80 bg-gradient-to-b from-[#0C1512] via-[#0F1F1A] to-[#15221D] overflow-hidden select-none">
                    <div className="absolute bottom-0 left-0 right-0 h-9 bg-[#BA1A1A]/20 border-t border-[#FFB4AB]/40 flex items-center justify-center text-[10px] font-mono text-[#FFDAD6] font-bold uppercase tracking-wider">
                        CRITICAL DANGER ZONE
                    </div>

                    {fallingWords.map((word) => {
                        const isMatchedPrefix = typed.length > 0 && word.text.startsWith(typed);
                        return (
                            <div
                                key={word.id}
                                style={{ left: `${word.x}%`, top: `${word.y}%` }}
                                className={`absolute font-mono text-xs sm:text-sm font-bold px-2.5 py-1 rounded-lg border shadow-md transition-colors ${
                                    word.y > 65
                                        ? 'bg-[#65322C] border-[#FFB4AB] text-[#FFDAD6]'
                                        : isMatchedPrefix
                                        ? 'bg-[#0C4A38] border-[#99D3BA] text-white'
                                        : 'bg-[#15221D] border-[#263C34] text-[#99D3BA]'
                                }`}
                            >
                                {isMatchedPrefix ? (
                                    <>
                                        <span className="text-[#F4C983] underline">{word.text.slice(0, typed.length)}</span>
                                        <span>{word.text.slice(typed.length)}</span>
                                    </>
                                ) : (
                                    word.text
                                )}
                            </div>
                        );
                    })}

                    {isGameOver && (
                        <div className="absolute inset-0 bg-black/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-4 text-center">
                            <Trophy size={36} className="text-[#F4C983]" />
                            <h3 className="text-xl font-bold text-white">Arcade Run Over</h3>
                            <p className="text-xs text-[#C2FDE4]">
                                Final Score: {score} · Cleared: {wordsCleared} · Missed: {missedCount}
                            </p>
                            <button
                                type="button"
                                onClick={handleRestart}
                                className="px-5 py-2.5 rounded-lg bg-[#99D3BA] text-[#003829] font-bold text-xs cursor-pointer hover:opacity-90 transition-opacity"
                            >
                                Play Again
                            </button>
                        </div>
                    )}
                </div>
            </GameWorkspace>
        </GameLayout>
    );
};

export default WordRainEngine;
