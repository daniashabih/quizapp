import React, { useState, useEffect } from 'react';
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

const FALLBACK_PUZZLES = [
    {
        id: 'cp_1',
        title: 'Filter & Map Evens Squared',
        language: 'javascript',
        technology: 'javascript',
        technologyName: 'JavaScript',
        difficulty: 'Beginner',
        description: 'Arrange blocks to filter even numbers and calculate their squares.',
        blocks: [
            'return squared;',
            'const numbers = [1, 2, 3, 4, 5, 6];',
            'const squared = evens.map(n => n * n);',
            'const evens = numbers.filter(n => n % 2 === 0);'
        ],
        hints: 'Variables must be initialized before they can be referenced in .filter() and .map() pipeline.',
        explanation: 'Variables must be initialized before they can be referenced in .filter() and .map() pipeline.',
        points: 100
    },
    {
        id: 'cp_2',
        title: 'Python Fibonacci Generator',
        language: 'python',
        technology: 'python',
        technologyName: 'Python',
        difficulty: 'Intermediate',
        description: 'Order statements to produce a Fibonacci list of length n.',
        blocks: [
            'return fib',
            'def get_fib(n):',
            '    for _ in range(2, n):',
            '        fib.append(fib[-1] + fib[-2])',
            '    fib = [0, 1]'
        ],
        hints: 'The function header defines scope, seed list is created, iterative loop appends sum, then list is returned.',
        explanation: 'The function header defines scope, seed list is created, iterative loop appends sum, then list is returned.',
        points: 200
    },
    {
        id: 'cp_3',
        title: 'SQL Top Department Salaries',
        language: 'sql',
        technology: 'sql',
        technologyName: 'SQL',
        difficulty: 'Advanced',
        description: 'Arrange clauses to aggregate average department salaries above 50k.',
        blocks: [
            'LIMIT 5;',
            'SELECT department, AVG(salary) AS avg_sal',
            'HAVING AVG(salary) > 50000',
            'FROM employees',
            'ORDER BY avg_sal DESC',
            'GROUP BY department'
        ],
        hints: 'SQL grammar requires SELECT, FROM, GROUP BY, HAVING, ORDER BY, and finally LIMIT.',
        explanation: 'SQL grammar requires SELECT, FROM, GROUP BY, HAVING, ORDER BY, and finally LIMIT.',
        points: 300
    },
    {
        id: 'cp_4',
        title: 'HTML Semantic Card Structure',
        language: 'html',
        technology: 'html',
        technologyName: 'HTML',
        difficulty: 'Beginner',
        description: 'Arrange HTML elements into a semantic card layout.',
        blocks: [
            '  </div>',
            '  <img src="avatar.jpg" alt="Profile" />',
            '<article class="user-card">',
            '  <div class="user-info">',
            '    <h3>Alex Rivera</h3>',
            '</article>'
        ],
        hints: 'HTML tags must open and close symmetrically, nesting the heading within the info wrapper.',
        explanation: 'HTML tags must open and close symmetrically, nesting the heading within the info wrapper.',
        points: 100
    }
];

export const CodePuzzleEngine = ({
    onGameOver,
    onScoreUpdate,
    isPaused,
    isMuted,
    technology,
    difficulty,
    sidebarExtras = null
}) => {
    const [puzzles, setPuzzles] = useState(FALLBACK_PUZZLES);
    const [loading, setLoading] = useState(true);
    const [puzzleIdx, setPuzzleIdx] = useState(0);
    const [blocks, setBlocks] = useState([]);
    const [initialScrambledBlocks, setInitialScrambledBlocks] = useState([]);
    const [status, setStatus] = useState(null); // 'correct' | 'incorrect' | 'revealed'
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [isValidating, setIsValidating] = useState(false);
    const [pointsAwarded, setPointsAwarded] = useState(0);
    const [feedbackExplanation, setFeedbackExplanation] = useState('');
    const [revealedSolution, setRevealedSolution] = useState(null);
    const [solvedPuzzleIds, setSolvedPuzzleIds] = useState(new Set());
    const [draggedIdx, setDraggedIdx] = useState(null);
    const onScoreUpdateRef = React.useRef(onScoreUpdate);

    useEffect(() => {
        onScoreUpdateRef.current = onScoreUpdate;
    }, [onScoreUpdate]);

    useEffect(() => {
        if (typeof isMuted === 'boolean') {
            gameAudio.setMuted(isMuted);
        }
    }, [isMuted]);

    const scrambleBlocks = (arr) => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    };

    useEffect(() => {
        let isMounted = true;

        async function initGame() {
            setLoading(true);
            let loadedPuzzles = FALLBACK_PUZZLES;
            const isDefaultFilter = (!technology || technology === 'all') && (!difficulty || difficulty === 'All Levels');

            try {
                const res = await gameService.getChallenges('code-puzzle', {
                    technology: technology && technology !== 'all' ? technology : undefined,
                    difficulty: difficulty && difficulty !== 'All Levels' ? difficulty : undefined
                });
                if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
                    loadedPuzzles = res.data.map(p => {
                        let parsedBlocks = p.blocks;
                        if (!parsedBlocks || parsedBlocks.length === 0) {
                            try {
                                const parsed = typeof p.content === 'string' ? JSON.parse(p.content) : (p.content || {});
                                parsedBlocks = parsed.blocks || parsed.shuffledBlocks || [];
                            } catch {
                                parsedBlocks = [];
                            }
                        }
                        return {
                            ...p,
                            blocks: parsedBlocks && parsedBlocks.length > 0 ? parsedBlocks : FALLBACK_PUZZLES[0].blocks
                        };
                    });
                } else {
                    const filtered = FALLBACK_PUZZLES.filter(p => {
                        const techMatch = !technology || technology === 'all' || p.technology === technology.toLowerCase();
                        const diffMatch = !difficulty || difficulty === 'All Levels' || p.difficulty.toLowerCase() === difficulty.toLowerCase();
                        return techMatch && diffMatch;
                    });
                    if (filtered.length > 0) loadedPuzzles = filtered;
                }
            } catch (err) {
                console.warn('[CodePuzzle] Using fallback puzzles due to API error:', err);
            }

            if (!isMounted) return;
            setPuzzles(loadedPuzzles);
            setPuzzleIdx(0);
            setStatus(null);
            setRevealedSolution(null);

            if (isDefaultFilter) {
                try {
                    const saved = await gameService.getProgress('code-puzzle');
                    if (saved && typeof saved.puzzleIndex === 'number' && saved.puzzleIndex < loadedPuzzles.length) {
                        const idx = Math.max(0, Math.min(saved.puzzleIndex, loadedPuzzles.length - 1));
                        const savedScore = Number(saved.score || 0);
                        const savedStreak = Number(saved.streak || 0);
                        const solvedSet = new Set(saved.completedPuzzles || []);

                        setPuzzleIdx(idx);
                        setScore(savedScore);
                        setStreak(savedStreak);
                        setSolvedPuzzleIds(solvedSet);
                        if (onScoreUpdateRef.current) onScoreUpdateRef.current(savedScore);

                        if (Array.isArray(saved.currentBlocks) && saved.currentBlocks.length > 0) {
                            setBlocks(saved.currentBlocks);
                            setInitialScrambledBlocks(saved.currentBlocks);
                            setLoading(false);
                            return;
                        }
                    }
                } catch {
                    // Ignore progress read errors
                }
            }

            if (isMounted) setLoading(false);
        }

        initGame();
        return () => { isMounted = false; };
    }, [technology, difficulty]);

    useEffect(() => {
        if (!puzzles || puzzles.length === 0 || loading) return;

        const currentPuzzle = puzzles[puzzleIdx] || puzzles[0];
        const rawBlocks = currentPuzzle.blocks && currentPuzzle.blocks.length > 0
            ? currentPuzzle.blocks
            : FALLBACK_PUZZLES[0].blocks;

        const shuffled = scrambleBlocks(rawBlocks);
        setBlocks(shuffled);
        setInitialScrambledBlocks([...shuffled]);
        setStatus(null);
        setFeedbackExplanation('');
        setRevealedSolution(null);
    }, [puzzleIdx, puzzles, loading]);

    const currentPuzzle = puzzles[puzzleIdx] || puzzles[0];

    const moveBlock = (fromIdx, toIdx) => {
        if (
            fromIdx === toIdx ||
            fromIdx < 0 ||
            toIdx < 0 ||
            toIdx >= blocks.length ||
            isPaused ||
            status === 'correct' ||
            isValidating
        ) {
            return;
        }

        const newBlocks = [...blocks];
        const [moved] = newBlocks.splice(fromIdx, 1);
        newBlocks.splice(toIdx, 0, moved);

        setBlocks(newBlocks);
        setStatus(null);
        gameAudio.playMove();

        gameService.saveProgress('code-puzzle', {
            puzzleIndex: puzzleIdx,
            score,
            streak,
            completedPuzzles: Array.from(solvedPuzzleIds),
            currentBlocks: newBlocks
        }).catch(() => {});
    };

    const handleReset = () => {
        if (isPaused || isValidating || status === 'correct') return;
        setBlocks([...initialScrambledBlocks]);
        setStatus(null);
        gameAudio.playMove();

        gameService.saveProgress('code-puzzle', {
            puzzleIndex: puzzleIdx,
            score,
            streak,
            completedPuzzles: Array.from(solvedPuzzleIds),
            currentBlocks: initialScrambledBlocks
        }).catch(() => {});
    };

    const handleCheckAnswer = async () => {
        if (isPaused || isValidating || status === 'correct') return;
        if (solvedPuzzleIds.has(currentPuzzle.id)) return;

        setIsValidating(true);

        try {
            const res = await gameService.verifyChallenge('code-puzzle', currentPuzzle.id, blocks);

            if (res && res.isCorrect) {
                setStatus('correct');

                const basePoints = res.points || (
                    currentPuzzle.difficulty === 'Advanced' ? 300 :
                    currentPuzzle.difficulty === 'Intermediate' ? 200 : 100
                );
                const streakBonus = streak * 20;
                const earnedPoints = basePoints + streakBonus;

                setPointsAwarded(earnedPoints);
                const newScore = score + earnedPoints;
                const newStreak = streak + 1;
                const newSolved = new Set(solvedPuzzleIds);
                newSolved.add(currentPuzzle.id);

                setScore(newScore);
                setStreak(newStreak);
                setSolvedPuzzleIds(newSolved);
                setFeedbackExplanation(res.explanation || currentPuzzle.explanation || 'Logical execution sequence verified.');

                gameAudio.playSuccess();
                if (onScoreUpdate) onScoreUpdate(newScore);

                const nextIdx = puzzleIdx + 1;
                await gameService.saveProgress('code-puzzle', {
                    puzzleIndex: nextIdx,
                    score: newScore,
                    streak: newStreak,
                    completedPuzzles: Array.from(newSolved),
                    currentBlocks: null
                });
            } else {
                setStatus('incorrect');
                setStreak(0);
                gameAudio.playError();
                if (res && res.solution) {
                    setRevealedSolution(res.solution);
                }
            }
        } catch (err) {
            console.error('Error verifying solution:', err);
            setStatus('incorrect');
            gameAudio.playError();
        } finally {
            setIsValidating(false);
        }
    };

    const handleNext = () => {
        if (puzzleIdx + 1 < puzzles.length) {
            setPuzzleIdx(prev => prev + 1);
        } else {
            gameAudio.playGameOver();
            gameService.clearProgress('code-puzzle').catch(() => {});
            if (onGameOver) {
                onGameOver({
                    score,
                    accuracy: 100,
                    metadata: { puzzlesSolved: puzzles.length, technology }
                });
            }
        }
    };

    const handleRevealSolution = () => {
        if (revealedSolution && Array.isArray(revealedSolution)) {
            setBlocks([...revealedSolution]);
            setStatus('revealed');
        } else if (currentPuzzle.solution) {
            try {
                const parsed = typeof currentPuzzle.solution === 'string'
                    ? JSON.parse(currentPuzzle.solution)
                    : currentPuzzle.solution;
                if (Array.isArray(parsed)) {
                    setBlocks([...parsed]);
                }
                setStatus('revealed');
            } catch {
                setStatus('revealed');
            }
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-14 bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] rounded-2xl shadow-sm w-full">
                <div className="w-12 h-12 rounded-xl bg-[#D0E8DC] dark:bg-[#15503E] flex items-center justify-center mb-3">
                    <Loader2 size={24} className="animate-spin text-[#003224] dark:text-[#99D3BA]" />
                </div>
                <p className="text-sm font-bold text-[#191C1B] dark:text-[#E1E3E0]">Loading Code Puzzle challenge...</p>
                <p className="text-xs text-[#404944] dark:text-[#C0C9C3] mt-1">Shuffling code blocks</p>
            </div>
        );
    }

    const techKey = String(currentPuzzle.technology || currentPuzzle.language || 'javascript').toLowerCase().trim();
    const techDisplay = currentPuzzle.technologyName || (currentPuzzle.language ? String(currentPuzzle.language).toUpperCase() : 'Code');
    const fileLabel = getExtensionForTech(techKey, 'puzzle.code');
    const challengePoints = currentPuzzle.points || (
        currentPuzzle.difficulty === 'Advanced' ? 300 :
        currentPuzzle.difficulty === 'Intermediate' ? 200 : 100
    );

    return (
        <GameLayout
            motionKey={currentPuzzle.id || puzzleIdx}
            sidebarExtras={sidebarExtras}
            ariaLabel="Code puzzle builder"
            infoPanel={
                <ChallengeInfoPanel
                    challengeNumber={puzzleIdx + 1}
                    totalChallenges={puzzles.length}
                    technologySlug={techKey}
                    technologyName={techDisplay}
                    difficulty={currentPuzzle.difficulty || difficulty || 'All Levels'}
                    points={challengePoints}
                    streak={streak}
                    title={currentPuzzle.title}
                    description={currentPuzzle.description}
                    progressLabel="Puzzle"
                    score={score}
                    hint={currentPuzzle.hints || currentPuzzle.explanation}
                />
            }
        >
            <GameWorkspace
                fileName={fileLabel}
                techLabel={techDisplay}
                modeLabel="Drag or reorder blocks"
                footerSlot={
                    <GameActionButtons
                        helperText={
                            status === 'correct'
                                ? 'Logical sequence verified!'
                                : 'Drag blocks or use arrows to order top-to-bottom'
                        }
                        onReset={handleReset}
                        resetDisabled={isPaused || isValidating || status === 'correct'}
                        showReset={status !== 'correct'}
                        onPrimary={status === 'correct' ? handleNext : handleCheckAnswer}
                        primaryLabel={
                            status === 'correct'
                                ? puzzleIdx + 1 < puzzles.length
                                    ? 'Next Puzzle'
                                    : 'Finish Round'
                                : 'Check Solution'
                        }
                        primaryIcon={status === 'correct' ? undefined : Sparkles}
                        primaryDisabled={status !== 'correct' && (isPaused || isValidating)}
                        primaryLoading={isValidating}
                        isNextState={status === 'correct'}
                    />
                }
            >
                <div className="p-4 sm:p-5 flex flex-col gap-2.5">
                    {blocks.map((line, idx) => (
                        <div
                            key={`${idx}_${line.slice(0, 12)}`}
                            draggable={!isPaused && status !== 'correct' && !isValidating}
                            onDragStart={() => setDraggedIdx(idx)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => {
                                if (draggedIdx !== null && draggedIdx !== idx) {
                                    moveBlock(draggedIdx, idx);
                                }
                                setDraggedIdx(null);
                            }}
                            onDragEnd={() => setDraggedIdx(null)}
                            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border font-mono text-xs sm:text-sm transition-all ${
                                status === 'correct'
                                    ? 'bg-[#15503E] border-[#99D3BA] text-white'
                                    : status === 'incorrect'
                                    ? 'bg-[#65322C]/40 border-[#FFB4AB]/60 text-[#FFDAD6]'
                                    : draggedIdx === idx
                                    ? 'bg-[#15503E]/70 border-[#99D3BA] opacity-75'
                                    : 'bg-[#15221D] border-[#263C34] text-[#E1E3E0] hover:border-[#99D3BA]/60 cursor-grab active:cursor-grabbing'
                            }`}
                        >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-x-auto">
                                <GripVertical size={15} className="text-[#7EB7A0] shrink-0" aria-hidden="true" />
                                <span className="text-xs font-bold text-[#7EB7A0] w-5 text-right select-none tabular-nums shrink-0">
                                    {idx + 1}.
                                </span>
                                <pre className="whitespace-pre font-mono m-0">{highlightCodeText(line, `p${idx}`)}</pre>
                            </div>

                            <div className="flex items-center gap-1 shrink-0 select-none">
                                <button
                                    type="button"
                                    onClick={() => moveBlock(idx, idx - 1)}
                                    disabled={idx === 0 || isPaused || status === 'correct' || isValidating}
                                    aria-label={`Move line ${idx + 1} up`}
                                    title="Move Up"
                                    className="p-2 rounded-lg bg-[#0C1512] hover:bg-[#15503E] text-[#C2FDE4] border border-[#263C34] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                                >
                                    <ArrowUp size={14} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => moveBlock(idx, idx + 1)}
                                    disabled={idx === blocks.length - 1 || isPaused || status === 'correct' || isValidating}
                                    aria-label={`Move line ${idx + 1} down`}
                                    title="Move Down"
                                    className="p-2 rounded-lg bg-[#0C1512] hover:bg-[#15503E] text-[#C2FDE4] border border-[#263C34] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                                >
                                    <ArrowDown size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {status === 'correct' && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="correct"
                            title={`Correct Arrangement! +${pointsAwarded} pts${streak > 1 ? ` (${streak}x Streak!)` : ''}`}
                            message={feedbackExplanation}
                        />
                    </div>
                )}

                {status === 'incorrect' && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="incorrect"
                            title="Not quite right yet."
                            message="Check the logical execution flow and try reordering the statements."
                            actionLabel={revealedSolution ? 'Reveal Solution' : null}
                            onAction={revealedSolution ? handleRevealSolution : null}
                        />
                    </div>
                )}

                {status === 'revealed' && (
                    <div className="px-5 pb-5">
                        <GameFeedback
                            status="revealed"
                            title="Solution Revealed"
                            message="Study the correct logical sequence above, then click Reset to practice arranging it yourself."
                        />
                    </div>
                )}
            </GameWorkspace>
        </GameLayout>
    );
};

export default CodePuzzleEngine;
