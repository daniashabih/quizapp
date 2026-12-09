import React, { useState, useEffect, useRef, useCallback, useMemo, lazy, Suspense } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
    Pause,
    RotateCcw,
    Trophy,
    Info,
    X,
    Sparkles,
    Gamepad2
} from 'lucide-react';
import { toast } from '../../services/notificationService';
import { useAuth } from '../../context/AuthContext';
import usePageSeo from '../../hooks/usePageSeo';
import { resolveGameTechnologyGuide, formatGameSeoTitle } from '../../config/seoPagesConfig';
import gameService, { FALLBACK_GAMES, FALLBACK_TECHNOLOGIES } from '../../services/gameService';
import gameAudio from '../../utils/gameAudio';
import { trackGameStart, trackGameComplete } from '../../utils/analytics';
import NotFound from '../NotFound';
import {
    GameHeader,
    GameToolbar,
    GameLayout,
    ChallengeInfoPanel,
    GameWorkspace,
    PracticeGuide,
    RelatedTracks
} from './components/ui';

// Coding Games Engines (Lazy-loaded per game)
const CodePuzzleEngine = lazy(() => import('./engines/CodePuzzleEngine'));
const FindTheBugEngine = lazy(() => import('./engines/FindTheBugEngine'));
const OutputPredictorEngine = lazy(() => import('./engines/OutputPredictorEngine'));
const CodeScrambleEngine = lazy(() => import('./engines/CodeScrambleEngine'));
const MissingCodeEngine = lazy(() => import('./engines/MissingCodeEngine'));
const CompleteTheCodeEngine = lazy(() => import('./engines/CompleteTheCodeEngine'));
const LogicBuilderEngine = lazy(() => import('./engines/LogicBuilderEngine'));
const SqlChallengeEngine = lazy(() => import('./engines/SqlChallengeEngine'));
const CodingMemoryMatchEngine = lazy(() => import('./engines/CodingMemoryMatchEngine'));

// Typing Games Engines (Lazy-loaded per game)
const SpeedTypingEngine = lazy(() => import('./engines/SpeedTypingEngine'));
const CodeTypingEngine = lazy(() => import('./engines/CodeTypingEngine'));
const SixtySecondChallengeEngine = lazy(() => import('./engines/SixtySecondChallengeEngine'));
const ErrorFreeTypingEngine = lazy(() => import('./engines/ErrorFreeTypingEngine'));
const SyntaxTypingEngine = lazy(() => import('./engines/SyntaxTypingEngine'));
const WordRainEngine = lazy(() => import('./engines/WordRainEngine'));

const GAME_ALIAS_CANONICAL_SLUGS = {
    'coding-memory-match': 'memory-match',
    'csharp-complete-the-code': 'complete-the-code',
    'complete-the-code-csharp': 'complete-the-code',
    'quiz-challenge-csharp': 'csharp-quiz-challenge',
    'csharp-quiz': 'csharp-quiz-challenge',
    'csharp-code-puzzle': 'code-puzzle',
    'code-puzzle-csharp': 'code-puzzle',
    'find-the-bug-csharp': 'find-the-bug',
    'csharp-find-the-bug': 'find-the-bug',
    'csharp-output-predictor': 'output-predictor',
    'output-predictor-csharp': 'output-predictor',
    'csharp-code-scramble': 'code-scramble',
    'code-scramble-csharp': 'code-scramble',
    'csharp-missing-code': 'missing-code',
    'missing-code-csharp': 'missing-code',
    'csharp-logic-builder': 'logic-builder',
    'logic-builder-csharp': 'logic-builder',
    'csharp-speed-typing': 'speed-typing',
    'csharp-syntax-typing': 'syntax-typing',
    'csharp-code-typing': 'code-typing',
    'csharp-accuracy-challenge': 'error-free-typing'
};

const GUIDE_SUBTITLE_BY_GAME = {
    'code-puzzle': 'How block ordering and execution flow work',
    'missing-code': 'How syntax recall and verification work',
    'complete-the-code': 'How inline C# completion and scoring work',
    'find-the-bug': 'How defect inspection and line matching work',
    'output-predictor': 'How runtime tracing and output checks work',
    'code-scramble': 'How algorithm reconstruction works',
    'logic-builder': 'How logical rules and test evaluation work',
    'sql-challenge': 'How isolated SQL queries and schemas work',
    'memory-match': 'How concept pairing and score bonuses work',
    'speed-typing': 'How live WPM and accuracy benchmarks work',
    'code-typing': 'How indentation and code muscle memory work',
    'sixty-second-challenge': 'How the 60-second sprint timer works',
    'error-free-typing': 'How zero-tolerance precision mode works',
    'syntax-typing': 'How symbol and operator drills work',
    'word-rain': 'How keyword waves and lives work'
};

export const GamePlayer = () => {
    const { slug } = useParams();
    const cleanSlug = String(slug || '').toLowerCase().trim();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { user } = useAuth();

    // Parse technology and difficulty from query params
    const defaultTechBySlug = (cleanSlug.startsWith('csharp-') || cleanSlug.endsWith('-csharp')) ? 'csharp' : 'all';
    const queryTech = searchParams.get('tech') || searchParams.get('technology') || defaultTechBySlug;
    const queryDifficulty = searchParams.get('difficulty') || 'All Levels';

    const [selectedTechnology, setSelectedTechnology] = useState(queryTech);
    const [selectedDifficulty, setSelectedDifficulty] = useState(queryDifficulty);

    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentScore, setCurrentScore] = useState(0);
    const [personalBest, setPersonalBest] = useState(0);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isMuted, setIsMuted] = useState(() => (typeof window !== 'undefined' ? gameAudio.isMuted : false));
    const [showInstructions, setShowInstructions] = useState(false);
    const [gameOverModal, setGameOverModal] = useState(null);
    const [playKey, setPlayKey] = useState(0);

    // Sync query params when slug changes
    useEffect(() => {
        const nextDefaultTech = (cleanSlug.startsWith('csharp-') || cleanSlug.endsWith('-csharp')) ? 'csharp' : 'all';
        setSelectedTechnology(searchParams.get('tech') || searchParams.get('technology') || nextDefaultTech);
        setSelectedDifficulty(searchParams.get('difficulty') || 'All Levels');
        setCurrentScore(0);
        setIsPaused(false);
        setGameOverModal(null);
    }, [cleanSlug, searchParams]);

    // Canonical redirect for legacy / non-standard slugs
    useEffect(() => {
        if (cleanSlug === 'coding-memory-match') {
            navigate('/games/memory-match', { replace: true });
        } else if (cleanSlug === 'csharp-complete-the-code' || cleanSlug === 'complete-the-code-csharp') {
            navigate('/games/complete-the-code', { replace: true });
        }
    }, [cleanSlug, navigate]);

    const fallbackGame = useMemo(() => {
        const direct = FALLBACK_GAMES.find(g => g.slug === cleanSlug);
        if (direct) return direct;
        const aliasedBase = GAME_ALIAS_CANONICAL_SLUGS[cleanSlug];
        return aliasedBase ? (FALLBACK_GAMES.find(g => g.slug === aliasedBase) || null) : null;
    }, [cleanSlug]);

    const matchedGame = game && String(game.slug || '').toLowerCase() === cleanSlug ? game : null;
    const seoGame = matchedGame || fallbackGame;
    const canonicalGameSlug = seoGame
        ? (seoGame.baseSlug || GAME_ALIAS_CANONICAL_SLUGS[cleanSlug] || seoGame.slug || cleanSlug)
        : (GAME_ALIAS_CANONICAL_SLUGS[cleanSlug] || cleanSlug);

    // Technical SEO: Dynamic Title, Description, and Canonical URL for each game
    usePageSeo({
        skip: loading && !seoGame,
        title: seoGame
            ? formatGameSeoTitle(seoGame.title, seoGame.category)
            : 'Interactive Coding & Typing Games: Free Practice | Hangbug',
        description: seoGame?.description
            || 'Play interactive coding and typing games on Hangbug to sharpen programming logic and keyboard speed.',
        canonicalPath: canonicalGameSlug ? `/games/${canonicalGameSlug}` : undefined,
        noindex: !seoGame,
        disableStructuredData: !seoGame,
        schemaType: 'WebPage',
        breadcrumbs: canonicalGameSlug && seoGame ? [
            { name: 'Home', path: '/' },
            { name: 'Games', path: '/games' },
            { name: seoGame.title, path: `/games/${canonicalGameSlug}` }
        ] : undefined,
        includeApplicationSchema: Boolean(canonicalGameSlug),
        softwareApplication: canonicalGameSlug && seoGame ? {
            slug: canonicalGameSlug,
            name: seoGame.title,
            category: seoGame.category,
            description: seoGame.description
        } : null,
        ogType: 'website'
    });

    const playerContainerRef = useRef(null);
    const gameStartTimeRef = useRef(0);
    const hasTrackedGameStartRef = useRef(false);
    const hasTrackedGameOverRef = useRef(false);

    useEffect(() => {
        gameStartTimeRef.current = Date.now();
    }, [cleanSlug]);

    // List of technologies that support this game
    const supportedTechs = useMemo(() => {
        return FALLBACK_TECHNOLOGIES.filter(
            t => !cleanSlug || t.supportedGames?.includes(cleanSlug) || (canonicalGameSlug && t.supportedGames?.includes(canonicalGameSlug))
        );
    }, [cleanSlug, canonicalGameSlug]);

    const handleToggleSound = () => {
        const newMuted = gameAudio.toggleMuted();
        setIsMuted(newMuted);
    };

    const handleTechChange = (newTech) => {
        setSelectedTechnology(newTech);
        setCurrentScore(0);
        setGameOverModal(null);
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            if (newTech && newTech !== 'all') {
                next.set('tech', newTech);
            } else {
                next.delete('tech');
                next.delete('technology');
            }
            return next;
        });
        setPlayKey(prev => prev + 1);
    };

    const handleDifficultyChange = (newDiff) => {
        setSelectedDifficulty(newDiff);
        setCurrentScore(0);
        setGameOverModal(null);
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            if (newDiff && newDiff !== 'All Levels') {
                next.set('difficulty', newDiff);
            } else {
                next.delete('difficulty');
            }
            return next;
        });
        setPlayKey(prev => prev + 1);
    };

    // Fetch game details
    const fetchGame = useCallback(async () => {
        setLoading(true);
        setGame(null);
        hasTrackedGameStartRef.current = false;
        hasTrackedGameOverRef.current = false;
        try {
            const res = await gameService.getGameBySlug(cleanSlug);
            if (res.success && res.data) {
                setGame(res.data);
                setPersonalBest(res.data.userHighScore || 0);
                setIsFavorite(Boolean(res.data.isFavorite));
                if (!hasTrackedGameStartRef.current) {
                    hasTrackedGameStartRef.current = true;
                    trackGameStart({
                        slug: res.data.slug || cleanSlug,
                        name: res.data.title || res.data.name || cleanSlug,
                        category: res.data.category || 'Educational'
                    });
                }
            } else if (!fallbackGame) {
                setGame(null);
            }
        } catch (err) {
            console.error('Error fetching game:', err);
            if (!fallbackGame) {
                setGame(null);
            }
        } finally {
            setLoading(false);
            gameStartTimeRef.current = Date.now();
        }
    }, [cleanSlug, fallbackGame]);

    useEffect(() => {
        fetchGame();
    }, [fetchGame]);

    // Fullscreen toggle with graceful CSS overlay fallback when browser Fullscreen API is unavailable
    const toggleFullscreen = async () => {
        try {
            if (!isFullscreen) {
                if (playerContainerRef.current?.requestFullscreen) {
                    await playerContainerRef.current.requestFullscreen();
                }
                setIsFullscreen(true);
            } else {
                if (document.fullscreenElement && document.exitFullscreen) {
                    await document.exitFullscreen();
                }
                setIsFullscreen(false);
            }
        } catch {
            setIsFullscreen(prev => !prev);
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    // Toggle favorite
    const handleToggleFavorite = async () => {
        if (!user) {
            toast.info('Sign in to save this game to your favorites.');
            return;
        }
        try {
            const res = await gameService.toggleFavorite(cleanSlug);
            if (res.success) {
                setIsFavorite(res.isFavorite);
                toast.success(res.message);
            }
        } catch (err) {
            console.error('Error favoriting game:', err);
            toast.error('Failed to update favorites.');
        }
    };

    // Live score callback from engine
    const handleScoreUpdate = useCallback((newScore) => {
        setCurrentScore(newScore);
        setPersonalBest(prevBest => (newScore > prevBest ? newScore : prevBest));
    }, []);

    // Game over callback from engine
    const handleGameOver = useCallback(async (scoreOrObj, optionalMeta = {}) => {
        const startedAt = gameStartTimeRef.current || Date.now();
        const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

        let finalScore = 0;
        let wpm = 0;
        let accuracy = 100;
        let metadata = optionalMeta;

        if (typeof scoreOrObj === 'object' && scoreOrObj !== null) {
            finalScore = scoreOrObj.score || 0;
            wpm = scoreOrObj.wpm || 0;
            accuracy = scoreOrObj.accuracy !== undefined ? scoreOrObj.accuracy : 100;
            metadata = scoreOrObj.metadata || optionalMeta;
        } else {
            finalScore = Number(scoreOrObj) || 0;
        }

        const isNewHigh = finalScore > 0 && finalScore >= personalBest;

        if (finalScore > personalBest) {
            setPersonalBest(finalScore);
        }

        setGameOverModal({
            score: finalScore,
            wpm,
            accuracy,
            isNewHigh,
            isGuest: !user,
            metadata
        });

        if (!hasTrackedGameOverRef.current) {
            hasTrackedGameOverRef.current = true;
            trackGameComplete({
                slug: cleanSlug,
                name: seoGame?.title || seoGame?.name || cleanSlug,
                score: finalScore,
                durationSeconds,
                wpm,
                accuracy
            });
        }

        try {
            const submitRes = await gameService.submitScore(cleanSlug, {
                score: finalScore,
                durationSeconds,
                accuracy,
                wpm,
                difficulty: selectedDifficulty || seoGame?.difficulty || 'All Levels',
                technology: selectedTechnology || 'all',
                metadata
            });
            if (submitRes?.isNewHighScore) {
                setGameOverModal(prev => (prev ? { ...prev, isNewHigh: true } : prev));
            }
        } catch (err) {
            console.error('Failed to save score:', err);
        }
    }, [cleanSlug, personalBest, selectedDifficulty, selectedTechnology, seoGame, user]);

    // Restart game
    const handleRestart = () => {
        setCurrentScore(0);
        setGameOverModal(null);
        setIsPaused(false);
        gameStartTimeRef.current = Date.now();
        gameService.clearProgress(cleanSlug).catch(() => {});
        hasTrackedGameOverRef.current = false;
        trackGameStart({
            slug: cleanSlug,
            name: seoGame?.title || seoGame?.name || cleanSlug,
            category: seoGame?.category || 'Educational'
        });
        setPlayKey(prev => prev + 1);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAF6] dark:bg-[#111412]">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-3 border-[#0C4A38] dark:border-[#99D3BA] border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-semibold text-[#404944] dark:text-[#C0C9C3]">Loading game challenge...</p>
                </div>
            </div>
        );
    }

    const activeGame = matchedGame || fallbackGame;
    if (!activeGame) return <NotFound />;

    const selectedTechObj = supportedTechs.find(t => t.slug === selectedTechnology);
    const guide = resolveGameTechnologyGuide(selectedTechnology, selectedTechObj?.name);
    const guideSubtitle = GUIDE_SUBTITLE_BY_GAME[canonicalGameSlug] || 'How gameplay and verification work';

    const sidebarExtras = !isFullscreen ? (
        <div className="flex flex-col gap-4">
            <PracticeGuide game={activeGame} subtitle={guideSubtitle} />
            <RelatedTracks selectedTechnology={selectedTechnology} guide={guide} />
        </div>
    ) : null;

    const renderEngine = () => {
        const engineProps = {
            key: `${playKey}_${selectedTechnology}_${selectedDifficulty}`,
            technology: selectedTechnology,
            difficulty: selectedDifficulty,
            onGameOver: handleGameOver,
            onScoreUpdate: handleScoreUpdate,
            isPaused,
            isMuted,
            gameSlug: cleanSlug,
            sidebarExtras
        };

        switch (canonicalGameSlug) {
            case 'code-puzzle':
                return <CodePuzzleEngine {...engineProps} />;
            case 'find-the-bug':
                return <FindTheBugEngine {...engineProps} />;
            case 'output-predictor':
            case 'csharp-oop-challenge':
            case 'csharp-collections-challenge':
            case 'csharp-linq-challenge':
            case 'csharp-exception-handling':
            case 'csharp-quiz-challenge':
                return <OutputPredictorEngine {...engineProps} />;
            case 'code-scramble':
                return <CodeScrambleEngine {...engineProps} />;
            case 'complete-the-code':
                return <CompleteTheCodeEngine {...engineProps} hideDifficultyFilter />;
            case 'missing-code':
                if (selectedTechnology === 'csharp' || cleanSlug === 'csharp-missing-code') {
                    return <CompleteTheCodeEngine {...engineProps} hideDifficultyFilter />;
                }
                return <MissingCodeEngine {...engineProps} />;
            case 'logic-builder':
                return <LogicBuilderEngine {...engineProps} />;
            case 'sql-challenge':
                return <SqlChallengeEngine {...engineProps} />;
            case 'memory-match':
                return <CodingMemoryMatchEngine {...engineProps} />;
            case 'speed-typing':
                return <SpeedTypingEngine {...engineProps} />;
            case 'code-typing':
                return <CodeTypingEngine {...engineProps} />;
            case 'sixty-second-challenge':
                return <SixtySecondChallengeEngine {...engineProps} />;
            case 'error-free-typing':
                return <ErrorFreeTypingEngine {...engineProps} />;
            case 'syntax-typing':
                return <SyntaxTypingEngine {...engineProps} />;
            case 'word-rain':
                return <WordRainEngine {...engineProps} />;
            default:
                return (
                    <GameLayout
                        motionKey={cleanSlug}
                        sidebarExtras={sidebarExtras}
                        infoPanel={
                            <ChallengeInfoPanel
                                challengeNumber={1}
                                totalChallenges={1}
                                technologySlug={selectedTechnology !== 'all' ? selectedTechnology : 'general'}
                                technologyName={selectedTechObj?.name || activeGame.category || 'Interactive'}
                                difficulty={selectedDifficulty || activeGame.difficulty || 'All Levels'}
                                points={100}
                                title={activeGame.title}
                                description={activeGame.description}
                                score={currentScore}
                            />
                        }
                    >
                        <GameWorkspace
                            fileName={`${cleanSlug || 'game'}.code`}
                            techLabel={activeGame.category}
                            modeLabel="Interactive Mode"
                            headerIcon={Gamepad2}
                            bodyClassName="p-8 text-center"
                        >
                            <p className="text-sm font-semibold text-[#C2FDE4]">
                                {activeGame.instructions || 'Ready to play this challenge.'}
                            </p>
                        </GameWorkspace>
                    </GameLayout>
                );
        }
    };

    return (
        <div
            ref={playerContainerRef}
            className={`min-h-screen flex flex-col bg-[#F8FAF6] dark:bg-[#111412] text-[#191C1B] dark:text-[#E1E3E0] overflow-x-clip ${
                isFullscreen ? 'fixed inset-0 z-50 overflow-y-auto' : ''
            }`}
        >
            {/* Unified Dark Emerald Top Gaming Header */}
            <GameHeader
                game={activeGame}
                canonicalSlug={canonicalGameSlug}
                score={currentScore}
                bestScore={personalBest}
                isPaused={isPaused}
                isMuted={isMuted}
                isFavorite={isFavorite}
                isFullscreen={isFullscreen}
                onTogglePause={() => setIsPaused(prev => !prev)}
                onRestart={handleRestart}
                onShowInstructions={() => setShowInstructions(true)}
                onToggleSound={handleToggleSound}
                onToggleFavorite={handleToggleFavorite}
                onToggleFullscreen={toggleFullscreen}
            />

            {/* Unified Technology & Difficulty Filter Bar */}
            <div className="w-full flex flex-wrap sm:flex-nowrap max-w-full">
                <div className="w-full flex max-w-full flex-wrap">
                    <div className="w-full">
                        <GameToolbar
                            selectedTechnology={selectedTechnology}
                            supportedTechnologies={supportedTechs}
                            onTechnologyChange={handleTechChange}
                            selectedDifficulty={selectedDifficulty}
                            onDifficultyChange={handleDifficultyChange}
                        />
                    </div>
                </div>
            </div>

            {/* Main Split-Pane Workspace */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 flex flex-col">
                {isPaused && (
                    <div className="mb-5 p-3.5 rounded-xl bg-amber-500/12 border border-amber-500/35 text-amber-900 dark:text-[#F4C983] text-xs flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2">
                            <Pause size={15} className="shrink-0" aria-hidden="true" />
                            <span>
                                <strong>Game Paused:</strong> Take a breath! Click Resume to continue.
                            </span>
                        </span>
                        <button
                            type="button"
                            onClick={() => setIsPaused(false)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#003224] text-white dark:bg-[#99D3BA] dark:text-[#003829] font-bold cursor-pointer shrink-0"
                        >
                            Resume
                        </button>
                    </div>
                )}

                <section aria-label="Interactive Game Workspace" className="w-full flex-1 flex flex-col">
                    <h2 className="sr-only">{activeGame.title} Interactive Challenge</h2>
                    <Suspense
                        fallback={
                            <div className="py-16 text-center text-xs font-semibold text-[#404944] dark:text-[#C0C9C3]">
                                Loading workspace...
                            </div>
                        }
                    >
                        {renderEngine()}
                    </Suspense>
                </section>
            </main>

            {/* INSTRUCTIONS MODAL */}
            {showInstructions && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="game-instructions-title"
                    className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <div className="bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] rounded-2xl p-6 max-w-md w-full shadow-2xl">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#C0C9C3] dark:border-[#404944]">
                            <h2 id="game-instructions-title" className="text-base font-black flex items-center gap-2 text-[#191C1B] dark:text-[#E1E3E0]">
                                <Info size={18} className="text-[#003224] dark:text-[#99D3BA]" /> How to Play: {activeGame.title}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowInstructions(false)}
                                aria-label="Close instructions"
                                className="p-1.5 rounded-xl hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-[#404944] dark:text-[#C0C9C3] transition-colors cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-4 text-xs text-[#404944] dark:text-[#C0C9C3] leading-relaxed">
                            <div>
                                <h3 className="font-bold text-[#191C1B] dark:text-[#E1E3E0] mb-1">Overview</h3>
                                <p>{activeGame.description}</p>
                            </div>
                            <div>
                                <h3 className="font-bold text-[#191C1B] dark:text-[#E1E3E0] mb-1">Instructions</h3>
                                <p>{activeGame.instructions}</p>
                            </div>
                            <div className="p-3 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                                <span className="font-bold text-[#191C1B] dark:text-[#E1E3E0] block mb-1">Category &amp; Difficulty</span>
                                <p>{activeGame.category} &bull; {selectedDifficulty || activeGame.difficulty || 'All Levels'}</p>
                            </div>
                        </div>

                        <div className="pt-5 mt-4 border-t border-[#C0C9C3] dark:border-[#404944] flex justify-end">
                            <button
                                type="button"
                                onClick={() => setShowInstructions(false)}
                                className="px-5 py-2.5 rounded-lg bg-[#003224] hover:bg-[#0C4A38] text-white dark:bg-[#99D3BA] dark:text-[#003829] text-xs font-bold cursor-pointer transition-colors"
                            >
                                Got it, Let&apos;s Play!
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* GAME OVER MODAL */}
            {gameOverModal && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="game-over-title"
                    className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                >
                    <div className="bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] rounded-2xl p-6 sm:p-8 max-w-md w-full text-center shadow-2xl">
                        <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 ${
                            gameOverModal.isNewHigh
                                ? 'bg-[#F4C983]/25 text-[#8C5E00] dark:text-[#F4C983] border border-[#F4C983]/50'
                                : 'bg-[#D0E8DC] dark:bg-[#15503E] text-[#003224] dark:text-[#99D3BA] border border-[#99D3BA]'
                        }`}>
                            {gameOverModal.isNewHigh ? <Trophy size={32} /> : <Sparkles size={32} />}
                        </div>

                        <h2 id="game-over-title" className="text-2xl font-display font-bold text-[#191C1B] dark:text-[#E1E3E0] mb-1">
                            {gameOverModal.isNewHigh ? 'New Personal Best!' : 'Challenge Complete!'}
                        </h2>
                        <p className="text-xs text-[#404944] dark:text-[#C0C9C3] mb-5">
                            {gameOverModal.isGuest
                                ? 'Sign in to save your scores permanently to the global leaderboard.'
                                : `Score verified and synced for ${activeGame.title}!`}
                        </p>

                        <div className={`grid ${gameOverModal.wpm > 0 ? 'grid-cols-3' : 'grid-cols-2'} gap-3 mb-6`}>
                            <div className="p-3.5 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                                <span className="text-[10px] uppercase font-bold text-[#404944] dark:text-[#C0C9C3] block mb-1">Final Score</span>
                                <span className="text-xl sm:text-2xl font-mono font-black text-[#003224] dark:text-[#99D3BA]">{gameOverModal.score}</span>
                            </div>
                            <div className="p-3.5 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                                <span className="text-[10px] uppercase font-bold text-[#404944] dark:text-[#C0C9C3] block mb-1">Accuracy</span>
                                <span className="text-xl sm:text-2xl font-mono font-black text-[#191C1B] dark:text-[#E1E3E0]">{gameOverModal.accuracy ?? 100}%</span>
                            </div>
                            {gameOverModal.wpm > 0 && (
                                <div className="p-3.5 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                                    <span className="text-[10px] uppercase font-bold text-[#404944] dark:text-[#C0C9C3] block mb-1">Speed</span>
                                    <span className="text-xl sm:text-2xl font-mono font-black text-[#003224] dark:text-[#99D3BA]">{gameOverModal.wpm} WPM</span>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                type="button"
                                onClick={handleRestart}
                                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#003224] hover:bg-[#0C4A38] text-white dark:bg-[#99D3BA] dark:text-[#003829] text-xs font-bold transition-colors cursor-pointer"
                            >
                                <RotateCcw size={15} /> Play Again
                            </button>
                            <Link
                                to="/games"
                                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] text-xs font-bold text-[#191C1B] dark:text-[#E1E3E0] hover:bg-[#E7E9E5] dark:hover:bg-[#282B29] transition-colors"
                            >
                                All Games
                            </Link>
                        </div>

                        {selectedTechnology && selectedTechnology !== 'all' && guide && (
                            <Link
                                to={guide.to}
                                className="inline-block mt-4 text-xs font-bold text-[#003224] dark:text-[#99D3BA] hover:underline"
                            >
                                {guide.label} &rarr;
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default GamePlayer;
