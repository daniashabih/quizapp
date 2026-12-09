import React, { useState, useEffect, useCallback } from 'react';
import { ArrowUp, ArrowDown, GripVertical, Sparkles, Loader2 } from 'lucide-react';
import gameService from '../../../services/gameService';
import gameAudio from '../../../utils/gameAudio';
import { highlightCodeText, getExtensionForTech } from '../utils/codeHighlighter';
import {
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    GameFeedback,
    GameActionButtons
} from '../components/ui';

const FALLBACK_SCRAMBLE_SETS = [
    {
        id: 'cs_1',
        title: 'JavaScript Async Fetch Pipeline',
        language: 'javascript',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Beginner',
        description: 'Arrange statements to fetch an API resource and safely handle HTTP errors.',
        statements: [
            'const res = await fetch("/api/data");',
            'if (!res.ok) throw new Error("HTTP " + res.status);',
            'const data = await res.json();',
            'return data;'
        ],
        solution: [
            'const res = await fetch("/api/data");',
            'if (!res.ok) throw new Error("HTTP " + res.status);',
            'const data = await res.json();',
            'return data;'
        ],
        explanation: 'The request is dispatched first, HTTP response status is verified, the JSON body stream is parsed, and finally the resulting object is returned.',
        points: 100
    },
    {
        id: 'cs_2',
        title: 'Python File Context Manager',
        language: 'python',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Intermediate',
        description: 'Order statements to open a log file with context manager and clean lines.',
        statements: [
            'with open("audit.log", "r") as file:',
            '    lines = file.readlines()',
            '    clean = [l.strip() for l in lines]',
            'print(f"Processed {len(clean)} entries")'
        ],
        solution: [
            'with open("audit.log", "r") as file:',
            '    lines = file.readlines()',
            '    clean = [l.strip() for l in lines]',
            'print(f"Processed {len(clean)} entries")'
        ],
        explanation: 'Open context manager handles opening and automatic closing, readlines reads into list, list comprehension cleans whitespace, and total count is logged.',
        points: 200
    },
    {
        id: 'cs_3',
        title: 'Binary Search Step Sequence',
        language: 'javascript',
        technology: 'dsa',
        technologyName: 'Data Structures & Algorithms',
        difficulty: 'Advanced',
        description: 'Reconstruct the core pointer updating logic for binary search.',
        statements: [
            'let low = 0, high = arr.length - 1;',
            'while (low <= high) {',
            '    const mid = Math.floor((low + high) / 2);',
            '    if (arr[mid] === target) return mid;',
            '    if (arr[mid] < target) low = mid + 1;'
        ],
        solution: [
            'let low = 0, high = arr.length - 1;',
            'while (low <= high) {',
            '    const mid = Math.floor((low + high) / 2);',
            '    if (arr[mid] === target) return mid;',
            '    if (arr[mid] < target) low = mid + 1;'
        ],
        explanation: 'Pointers are initialized, while loop guards the boundary, mid point is computed, equality checked, and pointer narrowed.',
        points: 300
    }
];

function shuffleNonIdentity(arr) {
    if (!Array.isArray(arr) || arr.length <= 1) return arr ? [...arr] : [];
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (copy.every((val, idx) => val === arr[idx])) {
        [copy[0], copy[1]] = [copy[1], copy[0]];
    }
    return copy;
}

export const CodeScrambleEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [challenges, setChallenges] = useState(FALLBACK_SCRAMBLE_SETS);
    const [scrambleIdx, setScrambleIdx] = useState(0);
    const [statements, setStatements] = useState([]);
    const [status, setStatus] = useState(null);
    const [score, setScore] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isValidating, setIsValidating] = useState(false);
    const [feedbackExplanation, setFeedbackExplanation] = useState('');
    const [selectedIdx, setSelectedIdx] = useState(null);
    const [draggedIdx, setDraggedIdx] = useState(null);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    useEffect(() => {
        let isMounted = true;
        async function loadChallenges() {
            setLoading(true);
            try {
                const res = await gameService.getChallenges('code-scramble', {
                    technology: technology && technology !== 'all' ? technology : undefined,
                    difficulty: difficulty && difficulty !== 'All Levels' ? difficulty : undefined
                });

                if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
                    const parsed = res.data.map(item => {
                        let stmts = item.statements || item.blocks || [];
                        if (stmts.length === 0 && typeof item.content === 'string') {
                            try {
                                const json = JSON.parse(item.content);
                                stmts = json.statements || json.blocks || [];
                            } catch {
                                stmts = item.content.split('\n').filter(Boolean);
                            }
                        }
                        return {
                            ...item,
                            statements: stmts.length > 0 ? stmts : ['statement_1()', 'statement_2()'],
                            explanation: item.explanation || 'Reconstructed sequence executes logically.'
                        };
                    });

                    if (isMounted) {
                        setChallenges(parsed);
                        setScrambleIdx(0);
                    }
                } else {
                    const filtered = FALLBACK_SCRAMBLE_SETS.filter(c => {
                        const techMatch = !technology || technology === 'all' || c.technology === technology.toLowerCase();
                        const diffMatch = !difficulty || difficulty === 'All Levels' || c.difficulty.toLowerCase() === difficulty.toLowerCase();
                        return techMatch && diffMatch;
                    });
                    if (isMounted) {
                        setChallenges(filtered.length > 0 ? filtered : FALLBACK_SCRAMBLE_SETS);
                        setScrambleIdx(0);
                    }
                }
            } catch (err) {
                console.warn('[CodeScramble] Using fallback challenges:', err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        loadChallenges();
        return () => { isMounted = false; };
    }, [technology, difficulty]);

    const challenge = challenges[scrambleIdx] || FALLBACK_SCRAMBLE_SETS[0];

    const reshuffle = useCallback(() => {
        if (!challenge) return;
        setStatements(shuffleNonIdentity(challenge.statements));
        setStatus(null);
        setSelectedIdx(null);
        setFeedbackExplanation('');
    }, [challenge]);

    useEffect(() => {
        reshuffle();
    }, [reshuffle, scrambleIdx]);

    const moveStatement = (fromIdx, toIdx) => {
        if (fromIdx === toIdx || toIdx < 0 || toIdx >= statements.length || isPaused || status === 'correct' || isValidating) return;
        const copy = [...statements];
        const [moved] = copy.splice(fromIdx, 1);
        copy.splice(toIdx, 0, moved);
        setStatements(copy);
        setSelectedIdx(null);
        setStatus(null);
        gameAudio.playMove();
    };

    const handleCardClick = (idx) => {
        if (isPaused || status === 'correct' || isValidating) return;
        if (selectedIdx === null) {
            setSelectedIdx(idx);
        } else if (selectedIdx === idx) {
            setSelectedIdx(null);
        } else {
            const copy = [...statements];
            [copy[selectedIdx], copy[idx]] = [copy[idx], copy[selectedIdx]];
            setStatements(copy);
            setSelectedIdx(null);
            setStatus(null);
            gameAudio.playMove();
        }
    };

    const handleCheck = async () => {
        if (isPaused || isValidating || status === 'correct') return;

        setIsValidating(true);
        let isMatch = false;
        let explanation = challenge.explanation;

        try {
            const res = await gameService.verifyChallenge('code-scramble', challenge.id, statements);
            if (res && typeof res.isCorrect === 'boolean') {
                isMatch = res.isCorrect;
                if (res.explanation) explanation = res.explanation;
            } else if (challenge.solution) {
                isMatch = statements.every((s, i) => s === challenge.solution[i]);
            }
        } catch {
            isMatch = challenge.solution ? statements.every((s, i) => s === challenge.solution[i]) : false;
        }

        setIsValidating(false);

        if (isMatch) {
            setStatus('correct');
            setFeedbackExplanation(explanation);
            const pts = challenge.points || 220;
            const newScore = score + pts;
            setScore(newScore);
            gameAudio.playSuccess();
            if (onScoreUpdate) onScoreUpdate(newScore);
        } else {
            setStatus('incorrect');
            gameAudio.playError();
        }
    };

    const handleNext = () => {
        if (scrambleIdx + 1 < challenges.length) {
            setScrambleIdx(prev => prev + 1);
        } else {
            gameAudio.playGameOver();
            if (onGameOver) {
                onGameOver({
                    score,
                    accuracy: 100,
                    metadata: { scramblesCompleted: challenges.length, technology }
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
                    Loading {technology && technology !== 'all' ? technology : 'coding'} scramble challenges...
                </p>
            </div>
        );
    }

    const techKey = String(challenge.technology || challenge.language || 'javascript').toLowerCase().trim();
    const techDisplay = challenge.technologyName || (challenge.language ? String(challenge.language).toUpperCase() : 'Code');
    const fileLabel = getExtensionForTech(techKey, 'scramble.code');
    const challengePoints = challenge.points || 220;

    return (
        <GameLayout
            motionKey={challenge.id || scrambleIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Code scramble workspace"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={scrambleIdx + 1}
                    totalChallenges={challenges.length}
                    technologySlug={techKey}
                    technologyName={techDisplay}
                    difficulty={challenge.difficulty || difficulty || 'All Levels'}
                    points={challengePoints}
                    title={challenge.title}
                    description={challenge.description || 'Rearrange the scrambled statements into an executable sequence.'}
                    progressLabel="Scramble"
                    score={score}
                    hint={challenge.hints || challenge.explanation}
                />
            }
        >
            <GameWorkspace
                fileName={fileLabel}
                techLabel={techDisplay}
                modeLabel="Drag, tap to swap, or reorder"
                footerSlot={
                    <GameActionButtons
                        helperText={
                            selectedIdx !== null
                                ? `Line ${selectedIdx + 1} selected — tap another line to swap`
                                : 'Drag blocks, tap two lines to swap, or use arrows'
                        }
                        onReset={reshuffle}
                        resetLabel="Re-shuffle"
                        resetDisabled={isPaused || isValidating || status === 'correct'}
                        showReset={status !== 'correct'}
                        onPrimary={status === 'correct' ? handleNext : handleCheck}
                        primaryLabel={
                            status === 'correct'
                                ? scrambleIdx + 1 < challenges.length
                                    ? 'Next Scramble'
                                    : 'Finish Round'
                                : 'Verify Sequence'
                        }
                        primaryIcon={status === 'correct' ? undefined : Sparkles}
                        primaryDisabled={status !== 'correct' && (isPaused || isValidating)}
                        primaryLoading={isValidating}
                        isNextState={status === 'correct'}
                    />
                }
            >
                <div className="p-4 sm:p-5 flex flex-col gap-2.5">
                    {statements.map((stmt, idx) => {
                        const isSelected = selectedIdx === idx;
                        return (
                            <div
                                key={`${idx}_${stmt.slice(0, 12)}`}
                                draggable={!isPaused && status !== 'correct' && !isValidating}
                                onDragStart={() => setDraggedIdx(idx)}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={() => {
                                    if (draggedIdx !== null && draggedIdx !== idx) {
                                        moveStatement(draggedIdx, idx);
                                    }
                                    setDraggedIdx(null);
                                }}
                                onDragEnd={() => setDraggedIdx(null)}
                                onClick={() => handleCardClick(idx)}
                                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border font-mono text-xs sm:text-sm transition-all cursor-pointer ${
                                    status === 'correct'
                                        ? 'bg-[#15503E] border-[#99D3BA] text-white'
                                        : status === 'incorrect'
                                        ? 'bg-[#65322C]/40 border-[#FFB4AB]/60 text-[#FFDAD6]'
                                        : isSelected
                                        ? 'bg-[#15503E] border-[#99D3BA] text-white ring-1 ring-[#99D3BA]'
                                        : 'bg-[#15221D] border-[#263C34] text-[#E1E3E0] hover:border-[#99D3BA]/60'
                                }`}
                            >
                                <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-x-auto">
                                    <GripVertical size={15} className="text-[#7EB7A0] shrink-0" aria-hidden="true" />
                                    <span className="text-xs font-bold text-[#7EB7A0] w-5 text-right select-none tabular-nums shrink-0">
                                        {idx + 1}.
                                    </span>
                                    <pre className="whitespace-pre font-mono m-0">{highlightCodeText(stmt, `s${idx}`)}</pre>
                                </div>

                                <div className="flex items-center gap-1 shrink-0 select-none" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        type="button"
                                        onClick={() => moveStatement(idx, idx - 1)}
                                        disabled={idx === 0 || isPaused || status === 'correct' || isValidating}
                                        aria-label={`Move statement ${idx + 1} up`}
                                        className="p-2 rounded-lg bg-[#0C1512] hover:bg-[#15503E] text-[#C2FDE4] border border-[#263C34] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                                    >
                                        <ArrowUp size={14} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => moveStatement(idx, idx + 1)}
                                        disabled={idx === statements.length - 1 || isPaused || status === 'correct' || isValidating}
                                        aria-label={`Move statement ${idx + 1} down`}
                                        className="p-2 rounded-lg bg-[#0C1512] hover:bg-[#15503E] text-[#C2FDE4] border border-[#263C34] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                                    >
                                        <ArrowDown size={14} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {status === 'correct' && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="correct"
                            title={`Sequence Reconstructed! (+${challengePoints} pts)`}
                            message={feedbackExplanation || challenge.explanation}
                        />
                    </div>
                )}

                {status === 'incorrect' && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="incorrect"
                            title="Incorrect Sequence"
                            message="Trace variable initialization, conditional guards, and return statements, then try again."
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default CodeScrambleEngine;
