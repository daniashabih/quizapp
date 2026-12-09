import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ShieldCheck, AlertOctagon, CheckCircle2 } from 'lucide-react';
import gameAudio from '../../../utils/gameAudio';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

const TECH_ERROR_FREE_PASSAGES = [
    {
        id: 'ef_gen_1',
        technology: 'general',
        technologyName: 'General',
        difficulty: 'Intermediate',
        text: 'In mission-critical software systems, every single keystroke must be deliberate. Strong type systems, automated unit tests, and rigorous static analysis catch defects before deployment.'
    },
    {
        id: 'ef_js_1',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Intermediate',
        text: 'Strict equality triple equals checks both type and value identity without coercion. Using const and let prevents accidental variable leaks into outer enclosing scopes.'
    },
    {
        id: 'ef_react_1',
        technology: 'react',
        technologyName: 'React.js',
        difficulty: 'Beginner',
        text: 'React state must always be treated as immutable. Updating objects or arrays requires creating shallow clones using the spread operator to trigger deterministic re-renders.'
    },
    {
        id: 'ef_py_1',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Intermediate',
        text: 'Python relies on uniform whitespace indentation to delineate code blocks. Mixing spaces and tabs results in TabError exceptions before script execution begins.'
    },
    {
        id: 'ef_php_1',
        technology: 'php',
        technologyName: 'PHP',
        difficulty: 'Beginner',
        text: 'Always parameterize SQL queries using PDO prepare statements to neutralize SQL injection vulnerabilities. Never concatenate raw user input directly into executable statements.'
    },
    {
        id: 'ef_sql_1',
        technology: 'sql',
        technologyName: 'SQL',
        difficulty: 'Intermediate',
        text: 'A database transaction must satisfy ACID properties completely. If any operation within the batch fails, the database issues a rollback to preserve integrity.'
    },
    {
        id: 'ef_flutter_1',
        technology: 'flutter',
        technologyName: 'Flutter',
        difficulty: 'Beginner',
        text: 'Flutter widgets are declarative configurations rather than persistent visual views. When build is called, Flutter constructs an efficient lightweight element tree.'
    },
    {
        id: 'ef_dart_1',
        technology: 'dart',
        technologyName: 'Dart',
        difficulty: 'Intermediate',
        text: 'Sound null safety ensures that variables cannot contain null values unless explicitly declared with a question mark, eliminating null pointer exceptions at runtime.'
    },
    {
        id: 'ef_csharp_1',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Beginner',
        text: 'In C#, nullable reference types enable the compiler to diagnose null dereferences at compile time. Always initialize variables before accessing their members.'
    },
    {
        id: 'ef_csharp_2',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Intermediate',
        text: 'Using declarations ensure deterministic resource cleanup. When using var connection leaves its enclosing scope, DisposeAsync closes the database connection cleanly.'
    },
    {
        id: 'ef_csharp_3',
        technology: 'csharp',
        technologyName: 'C#',
        difficulty: 'Advanced',
        text: 'In high-reliability C# financial engines, checked arithmetic blocks enforce OverflowException detection if arithmetic operations exceed maximum type bounds.'
    },
    {
        id: 'ef_devops_1',
        technology: 'agile-devops',
        technologyName: 'Agile & DevOps',
        difficulty: 'Intermediate',
        text: 'Automated rollback gates monitor error budgets and latency percentiles after canary deployment, halting progressive delivery whenever service level objectives degrade.'
    }
];

export const ErrorFreeTypingEngine = ({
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
    const [hasError, setHasError] = useState(false);
    const [totalErrors, setTotalErrors] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [startTime, setStartTime] = useState(null);
    const [wpm, setWpm] = useState(0);
    const [score, setScore] = useState(0);

    const inputRef = useRef(null);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    const filteredPassages = useMemo(() => {
        const hasTech = technology && technology !== 'all';
        const hasDiff = difficulty && difficulty !== 'All Levels';
        const matched = TECH_ERROR_FREE_PASSAGES.filter(p => {
            const techOk = !hasTech || p.technology.toLowerCase() === technology.toLowerCase();
            const diffOk = !hasDiff || p.difficulty.toLowerCase() === difficulty.toLowerCase();
            return techOk && diffOk;
        });
        if (matched.length > 0) return matched;
        if (hasTech) {
            const techOnly = TECH_ERROR_FREE_PASSAGES.filter(p => p.technology.toLowerCase() === technology.toLowerCase());
            if (techOnly.length > 0) return techOnly;
        }
        return TECH_ERROR_FREE_PASSAGES;
    }, [technology, difficulty]);

    const safeIdx = passageIdx < filteredPassages.length ? passageIdx : 0;
    const activePassage = filteredPassages[safeIdx] || TECH_ERROR_FREE_PASSAGES[0];
    const PASSAGE = activePassage.text;

    useEffect(() => {
        setTyped('');
        setHasError(false);
        setTotalErrors(0);
        setIsComplete(false);
        setStartTime(null);
        setWpm(0);
        if (inputRef.current) inputRef.current.focus();
    }, [safeIdx, technology, difficulty]);

    useEffect(() => {
        if (!startTime || isComplete || isPaused) return;
        const interval = setInterval(() => {
            const elapsedMins = (Date.now() - startTime) / 60000;
            if (elapsedMins > 0) {
                const wordsTyped = typed.trim().split(/\s+/).filter(Boolean).length;
                setWpm(Math.round(wordsTyped / elapsedMins));
            }
        }, 300);
        return () => clearInterval(interval);
    }, [startTime, typed, isComplete, isPaused]);

    const resetRun = () => {
        setTyped('');
        setHasError(false);
        setTotalErrors(0);
        setIsComplete(false);
        setStartTime(null);
        setWpm(0);
        inputRef.current?.focus();
    };

    const handleChange = (e) => {
        if (isComplete || isPaused) return;
        const val = e.target.value;

        if (!startTime && val.length > 0) {
            setStartTime(Date.now());
        }

        if (val.length < typed.length) {
            setTyped(val);
            const isNowErrorFree = val === PASSAGE.slice(0, val.length);
            setHasError(!isNowErrorFree);
            return;
        }

        if (hasError) {
            return;
        }

        const nextCharIdx = val.length - 1;
        if (val[nextCharIdx] !== PASSAGE[nextCharIdx]) {
            setHasError(true);
            setTotalErrors(prev => prev + 1);
            setTyped(val);
            gameAudio.playError();
            return;
        }

        setTyped(val);

        if (val.length >= PASSAGE.length) {
            setIsComplete(true);
            const elapsedMins = Math.max(0.01, (Date.now() - (startTime || Date.now())) / 60000);
            const finalWpm = Math.max(1, Math.round(PASSAGE.split(/\s+/).length / elapsedMins));
            const accuracy = Math.max(0, Math.round((PASSAGE.length / (PASSAGE.length + totalErrors)) * 100));
            const finalScore = Math.round(finalWpm * 20 * (accuracy / 100));

            setWpm(finalWpm);
            setScore(finalScore);
            gameAudio.playSuccess();
            if (onScoreUpdate) onScoreUpdate(finalScore);
            if (onGameOver) {
                onGameOver({
                    score: finalScore,
                    wpm: finalWpm,
                    accuracy,
                    metadata: { totalErrors, technology: activePassage.technology }
                });
            }
        }
    };

    const liveAccuracy = PASSAGE.length > 0
        ? Math.max(0, Math.round((typed.length / Math.max(1, typed.length + totalErrors)) * 100))
        : 100;
    const progressPercent = PASSAGE.length > 0 ? Math.min(100, Math.round((typed.length / PASSAGE.length) * 100)) : 0;

    const statusBadge = (
        <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                hasError
                    ? 'bg-[#FFDAD6] text-[#93000A] border border-[#BA1A1A]'
                    : 'bg-[#D0E8DC] dark:bg-[#15503E] text-[#152B22] dark:text-[#99D3BA]'
            }`}
        >
            {hasError ? <AlertOctagon size={11} /> : <CheckCircle2 size={11} />}
            <span>{hasError ? 'MISTAKE LOCKED' : 'FLAWLESS'}</span>
        </span>
    );

    const inputSlot = (
        <div className="px-5 py-4 bg-[#F8FAF6] dark:bg-[#141816] border-t border-[#C0C9C3] dark:border-[#404944]">
            <input
                ref={inputRef}
                type="text"
                value={typed}
                onChange={handleChange}
                disabled={isComplete || isPaused}
                aria-label="Error free typing input"
                placeholder={hasError ? 'Press Backspace to clear mistake...' : 'Type flawlessly...'}
                className={`w-full px-4 py-3 rounded-xl border text-sm font-mono text-[#191C1B] dark:text-[#E1E3E0] focus:outline-none transition-colors ${
                    hasError
                        ? 'bg-[#FFDAD6]/30 border-[#BA1A1A] focus:ring-2 focus:ring-[#BA1A1A]'
                        : 'bg-white dark:bg-[#191C1B] border-[#C0C9C3] dark:border-[#404944] focus:ring-2 focus:ring-[#003224] dark:focus:ring-[#99D3BA]'
                }`}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
            />
        </div>
    );

    return (
        <GameLayout
            motionKey={activePassage.id || safeIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Error free typing workspace"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={safeIdx + 1}
                    totalChallenges={filteredPassages.length}
                    technologySlug={activePassage.technology}
                    technologyName={activePassage.technologyName || 'Precision'}
                    difficulty={activePassage.difficulty || difficulty || 'Advanced'}
                    points={null}
                    statusBadge={statusBadge}
                    title="Error-Free Typing Challenge"
                    description="Zero mistakes permitted! Any wrong keystroke locks typing progress until backspaced."
                    progressLabel="Passage"
                    progressPercent={progressPercent}
                    score={score}
                    scoreLabel={`${typed.length} / ${PASSAGE.length} chars`}
                    metrics={[
                        { label: 'Speed', value: `${wpm} WPM` },
                        { label: 'Accuracy', value: `${liveAccuracy}%` },
                        { label: 'Corrections', value: totalErrors, valueClassName: totalErrors > 0 ? 'text-[#BA1A1A] dark:text-[#FFB4AB]' : undefined }
                    ]}
                />
            }
        >
            <GameWorkspace
                fileName="precision.txt"
                techLabel={activePassage.technologyName || 'PRECISION'}
                modeLabel={hasError ? 'Backspace to unlock' : 'Zero-error mode'}
                headerIcon={ShieldCheck}
                onBodyClick={() => inputRef.current?.focus()}
                bodyClassName="cursor-text"
                controlsSlot={inputSlot}
                footerSlot={
                    <GameActionButtons
                        helperText={
                            hasError
                                ? 'Typo detected — press Backspace to resume'
                                : `Progress: ${typed.length} / ${PASSAGE.length} characters`
                        }
                        onReset={resetRun}
                        resetLabel="Retry Precision Run"
                        onPrimary={isComplete && safeIdx + 1 < filteredPassages.length ? () => setPassageIdx(prev => prev + 1) : null}
                        primaryLabel="Next Passage"
                        isNextState={true}
                    />
                }
            >
                <div
                    className={`p-5 sm:p-6 font-mono text-sm sm:text-base leading-relaxed tracking-wide select-none min-h-[160px] transition-colors ${
                        hasError ? 'bg-[#65322C]/35' : ''
                    }`}
                >
                    {PASSAGE.split('').map((char, i) => {
                        let color = 'text-[#7EB7A0]/65';
                        const isCurrent = i === typed.length;

                        if (i < typed.length) {
                            color = typed[i] === char
                                ? 'text-[#99D3BA] bg-[#15503E] font-semibold rounded-[2px]'
                                : 'text-[#FFDAD6] bg-[#BA1A1A] font-bold underline rounded-[2px]';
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

                {isComplete && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="correct"
                            title={`Flawless Run Completed! (+${score} pts)`}
                            message={`Speed: ${wpm} WPM · Accuracy: ${liveAccuracy}% · Total corrections required: ${totalErrors}.`}
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default ErrorFreeTypingEngine;
