import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Timer } from 'lucide-react';
import gameAudio from '../../../utils/gameAudio';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

const TECH_WORD_BANKS = {
    react: [
        'component', 'usestate', 'useeffect', 'usememo', 'usecallback',
        'useref', 'usecontext', 'fragment', 'suspense', 'portal',
        'props', 'state', 'render', 'reconciliation', 'hydrate',
        'lifecycle', 'synthetic', 'strictmode', 'memo', 'dispatch',
        'reducer', 'payload', 'provider', 'consumer', 'children'
    ],
    javascript: [
        'function', 'variable', 'constant', 'boolean', 'integer',
        'closure', 'hoisting', 'prototype', 'promise', 'async',
        'await', 'callback', 'eventloop', 'destructure', 'generator',
        'microtask', 'symbol', 'spread', 'rest', 'currying',
        'immutable', 'debounce', 'throttle', 'module', 'transpile'
    ],
    python: [
        'def', 'lambda', 'generator', 'decorator', 'comprehension',
        'tuple', 'dictionary', 'dunder', 'inherit', 'polymorphism',
        'yield', 'import', 'package', 'virtualenv', 'docstring',
        'mutable', 'immutable', 'iteration', 'recursion', 'assertion',
        'exception', 'finally', 'with', 'contextmanager', 'slice'
    ],
    csharp: [
        'namespace', 'interface', 'abstract', 'override', 'virtual',
        'sealed', 'readonly', 'record', 'struct', 'delegate',
        'async', 'await', 'linq', 'enumerable', 'dictionary',
        'nullable', 'generics', 'exception', 'finally', 'dispose'
    ],
    php: [
        'artisan', 'eloquent', 'migration', 'blade', 'controller',
        'middleware', 'facade', 'provider', 'composer', 'namespace',
        'request', 'response', 'session', 'cookie', 'validation',
        'trait', 'interface', 'abstract', 'constructor', 'property'
    ],
    laravel: [
        'artisan', 'eloquent', 'migration', 'blade', 'controller',
        'middleware', 'facade', 'provider', 'composer', 'namespace',
        'routing', 'resource', 'service', 'singleton', 'pipeline',
        'collection', 'eagerloading', 'hasmany', 'belongsto', 'morph'
    ],
    sql: [
        'select', 'insert', 'update', 'delete', 'where',
        'groupby', 'orderby', 'having', 'innerjoin', 'leftjoin',
        'primarykey', 'foreignkey', 'cascade', 'index', 'unique',
        'database', 'schema', 'table', 'column', 'aggregate'
    ],
    mysql: [
        'select', 'insert', 'update', 'delete', 'where',
        'groupby', 'orderby', 'having', 'innerjoin', 'leftjoin',
        'innodb', 'autoincrement', 'transaction', 'commit', 'rollback',
        'isolation', 'btree', 'collation', 'foreignkey', 'procedure'
    ],
    mongodb: [
        'document', 'collection', 'database', 'aggregate', 'pipeline',
        'match', 'group', 'project', 'unwind', 'lookup',
        'findone', 'insertmany', 'updateone', 'deleteone', 'objectid',
        'bson', 'schema', 'sharding', 'replicaset', 'index'
    ],
    flutter: [
        'widget', 'stateless', 'stateful', 'buildcontext', 'setstate',
        'scaffold', 'appbar', 'listview', 'column', 'row',
        'container', 'futurebuilder', 'streambuilder', 'navigator', 'route'
    ],
    dart: [
        'widget', 'stateless', 'stateful', 'future', 'stream',
        'nullsafety', 'pattern', 'records', 'extension', 'mixin',
        'isolate', 'async', 'await', 'cascade', 'typedef'
    ],
    html: [
        'doctype', 'article', 'section', 'nav', 'header',
        'footer', 'canvas', 'iframe', 'button', 'input',
        'textarea', 'select', 'option', 'form', 'label'
    ],
    css: [
        'flexbox', 'grid', 'margin', 'padding', 'border',
        'display', 'position', 'absolute', 'relative', 'fixed',
        'zindex', 'opacity', 'transition', 'animation', 'transform'
    ],
    'agile-devops': [
        'scrum', 'sprint', 'kanban', 'backlog', 'retrospective',
        'pipeline', 'docker', 'kubernetes', 'terraform', 'ci',
        'cd', 'deployment', 'rollback', 'monitoring', 'telemetry'
    ]
};

const DEFAULT_WORD_BANK = [
    'function', 'variable', 'constant', 'boolean', 'integer',
    'string', 'array', 'object', 'closure', 'promise',
    'async', 'await', 'return', 'import', 'export',
    'class', 'interface', 'extends', 'implements', 'override',
    'private', 'protected', 'public', 'static', 'readonly',
    'database', 'schema', 'migration', 'endpoint', 'request',
    'response', 'header', 'status', 'payload', 'token',
    'encrypt', 'decrypt', 'session', 'cookie', 'storage',
    'testing', 'assertion', 'mocking', 'deploy', 'pipeline',
    'iteration', 'recursion', 'algorithm', 'complexity', 'lambda'
];

export const SixtySecondChallengeEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [timeLeft, setTimeLeft] = useState(60);
    const [isActive, setIsActive] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [currentWordIdx, setCurrentWordIdx] = useState(0);
    const [inputValue, setInputValue] = useState('');
    const [correctWords, setCorrectWords] = useState(0);
    const [errors, setErrors] = useState(0);
    const [score, setScore] = useState(0);

    const inputRef = useRef(null);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    const wordBank = useMemo(() => {
        const base = (!technology || technology === 'all')
            ? DEFAULT_WORD_BANK
            : (TECH_WORD_BANKS[technology.toLowerCase()] || DEFAULT_WORD_BANK);
        if (difficulty === 'Beginner') {
            const shortWords = base.filter(w => w.length <= 7);
            return shortWords.length >= 6 ? shortWords : base;
        }
        if (difficulty === 'Advanced') {
            const longWords = base.filter(w => w.length >= 7);
            return longWords.length >= 6 ? longWords : base;
        }
        return base;
    }, [technology, difficulty]);

    useEffect(() => {
        if (!isActive || isFinished || isPaused) return;

        if (timeLeft <= 0) {
            setIsFinished(true);
            setIsActive(false);

            const finalWpm = correctWords;
            const accuracy = Math.round((correctWords / (correctWords + errors || 1)) * 100);
            const finalScore = finalWpm * 10;
            setScore(finalScore);
            gameAudio.playGameOver();

            if (onScoreUpdate) onScoreUpdate(finalScore);
            if (onGameOver) {
                onGameOver({
                    score: finalScore,
                    wpm: finalWpm,
                    accuracy,
                    metadata: { correctWords, errors, technology }
                });
            }
            return;
        }

        const interval = setInterval(() => {
            setTimeLeft(t => t - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [isActive, timeLeft, isFinished, isPaused, correctWords, errors, onGameOver, onScoreUpdate, technology]);

    const handleKeyDown = (e) => {
        if (isFinished || isPaused) return;

        if (!isActive && e.key.length === 1) {
            setIsActive(true);
        }

        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            const typedWord = inputValue.trim().toLowerCase();
            if (!typedWord) return;

            const targetWord = wordBank[currentWordIdx % wordBank.length].toLowerCase();
            if (typedWord === targetWord) {
                const nextCorrect = correctWords + 1;
                const nextScore = nextCorrect * 10;
                setCorrectWords(nextCorrect);
                setScore(nextScore);
                gameAudio.playMove();
                if (onScoreUpdate) onScoreUpdate(nextScore);
            } else {
                setErrors(er => er + 1);
                gameAudio.playError();
            }

            setInputValue('');
            setCurrentWordIdx(prev => prev + 1);
        }
    };

    const handleRestart = () => {
        setTimeLeft(60);
        setIsActive(false);
        setIsFinished(false);
        setCurrentWordIdx(0);
        setInputValue('');
        setCorrectWords(0);
        setErrors(0);
        setScore(0);
        if (inputRef.current) inputRef.current.focus();
    };

    const currentWord = wordBank[currentWordIdx % wordBank.length];
    const upcomingWords = [
        wordBank[(currentWordIdx + 1) % wordBank.length],
        wordBank[(currentWordIdx + 2) % wordBank.length],
        wordBank[(currentWordIdx + 3) % wordBank.length]
    ];
    const accuracyPct = correctWords + errors > 0 ? Math.round((correctWords / (correctWords + errors)) * 100) : 100;
    const techKey = technology && technology !== 'all' ? technology.toLowerCase() : 'general';
    const techDisplay = technology && technology !== 'all' ? technology.toUpperCase() : 'General';

    const inputBarSlot = (
        <div className="px-5 py-4 bg-[#F8FAF6] dark:bg-[#141816] border-t border-[#C0C9C3] dark:border-[#404944]">
            <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isFinished || isPaused}
                aria-label="60 second word sprint input"
                placeholder={isActive ? 'Type word and press Spacebar...' : 'Start typing to begin 60s countdown...'}
                className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] text-base font-mono text-center text-[#191C1B] dark:text-[#E1E3E0] focus:outline-none focus:ring-2 focus:ring-[#003224] dark:focus:ring-[#99D3BA]"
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
            ariaLabel="60 second sprint workspace"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={60 - timeLeft}
                    totalChallenges={60}
                    technologySlug={techKey}
                    technologyName={techDisplay}
                    difficulty={difficulty || 'All Levels'}
                    points={null}
                    title="60-Second Developer Challenge"
                    description="Type as many programming keywords as possible before the 60-second sprint timer reaches zero."
                    progressLabel="Time Elapsed"
                    progressPercent={Math.round(((60 - timeLeft) / 60) * 100)}
                    score={score}
                    scoreLabel={`${timeLeft}s left`}
                    metrics={[
                        { label: 'Time Left', value: `${timeLeft}s`, valueClassName: timeLeft <= 10 ? 'text-[#BA1A1A] dark:text-[#FFB4AB]' : undefined },
                        { label: 'Words', value: correctWords },
                        { label: 'Accuracy', value: `${accuracyPct}%` }
                    ]}
                />
            }
        >
            <GameWorkspace
                fileName="sprint_60s.sh"
                techLabel={techDisplay}
                modeLabel={`${timeLeft}s remaining`}
                headerIcon={Timer}
                onBodyClick={() => inputRef.current?.focus()}
                bodyClassName="cursor-text"
                controlsSlot={inputBarSlot}
                footerSlot={
                    <GameActionButtons
                        helperText={
                            <span>
                                Press <kbd className="px-1.5 py-0.5 rounded bg-[#EDEEEB] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] font-mono">Space</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-[#EDEEEB] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] font-mono">Enter</kbd> to submit word
                            </span>
                        }
                        onReset={handleRestart}
                        resetLabel="Reset Sprint"
                        onPrimary={isFinished ? handleRestart : null}
                        primaryLabel="Try Again"
                    />
                }
            >
                <div className="p-6 sm:p-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4 select-none min-h-[160px]">
                    <span className="text-2xl sm:text-3xl font-mono font-bold text-[#99D3BA] px-4 py-2 rounded-xl bg-[#15503E] border border-[#99D3BA]">
                        {currentWord}
                    </span>
                    {upcomingWords.map((w, idx) => (
                        <span key={idx} className="text-lg sm:text-xl font-mono text-[#7EB7A0]/55">
                            {w}
                        </span>
                    ))}
                </div>

                {isFinished && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="correct"
                            title={`Sprint Completed! ${correctWords} WPM (+${score} pts)`}
                            message={`Correct words: ${correctWords} · Errors: ${errors} · Accuracy: ${accuracyPct}%`}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default SixtySecondChallengeEngine;
