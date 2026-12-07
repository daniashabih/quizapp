import React, { useState, useEffect, useRef, useCallback, useMemo, lazy, Suspense } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
    ArrowLeft,
    Maximize2,
    Minimize2,
    Play,
    Pause,
    RotateCcw,
    Heart,
    Trophy,
    Info,
    X,
    Sparkles,
    Flame,
    Share2,
    Volume2,
    VolumeX,
    Code2,
    Keyboard,
    Layers,
    ChevronDown,
    BookOpen
} from 'lucide-react';
import { toast } from '../../services/notificationService';
import { useAuth } from '../../context/AuthContext';
import usePageSeo from '../../hooks/usePageSeo';
import { resolveGameTechnologyGuide, formatGameSeoTitle } from '../../config/seoPagesConfig';
import gameService, { FALLBACK_GAMES, FALLBACK_TECHNOLOGIES } from '../../services/gameService';
import TechIcon from './components/TechIcon';
import gameAudio from '../../utils/gameAudio';
import { trackGameStart, trackGameComplete } from '../../utils/analytics';
import NotFound from '../NotFound';
import FaqSection from '../../components/FaqSection';
import BrandLogo from '../../components/BrandLogo';
import { getGameFaqs } from '../../services/aeoContent';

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
        : '';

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
    const gameStartTimeRef = useRef(Date.now());
    const hasTrackedGameStartRef = useRef(false);
    const hasTrackedGameOverRef = useRef(false);

    // List of technologies that support this game (or all fallback techs)
    const supportedTechs = useMemo(() => {
        return FALLBACK_TECHNOLOGIES.filter(t => !slug || t.supportedGames?.includes(slug) || (canonicalGameSlug && t.supportedGames?.includes(canonicalGameSlug)));
    }, [slug, canonicalGameSlug]);

    const handleToggleSound = () => {
        const newMuted = gameAudio.toggleMuted();
        setIsMuted(newMuted);
    };

    // Handle technology change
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

    // Handle difficulty change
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
            } else if (fallbackGame) {
                // Rely on static fallback game definition
            } else {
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

    // Handle full screen toggle
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            if (playerContainerRef.current?.requestFullscreen) {
                playerContainerRef.current.requestFullscreen();
                setIsFullscreen(true);
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                setIsFullscreen(false);
            }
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
            const res = await gameService.toggleFavorite(slug);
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
    const handleScoreUpdate = (newScore) => {
        setCurrentScore(newScore);
        if (newScore > personalBest) {
            setPersonalBest(newScore);
        }
    };

    // Game over callback from engine
    const handleGameOver = async (scoreOrObj, optionalMeta = {}) => {
        const durationSeconds = Math.round((Date.now() - gameStartTimeRef.current) / 1000);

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

        const isNewHigh = finalScore > personalBest;

        if (isNewHigh) {
            setPersonalBest(finalScore);
        }

        setGameOverModal({
            score: finalScore,
            wpm,
            accuracy,
            isNewHigh,
            metadata
        });

        if (!hasTrackedGameOverRef.current) {
            hasTrackedGameOverRef.current = true;
            trackGameComplete({
                slug,
                name: game?.title || game?.name || slug,
                score: finalScore,
                durationSeconds,
                wpm,
                accuracy
            });
        }

        // Submit score to backend
        try {
            await gameService.submitScore(slug, {
                score: finalScore,
                durationSeconds,
                accuracy,
                wpm,
                difficulty: selectedDifficulty || game?.difficulty || 'All Levels',
                technology: selectedTechnology || 'all',
                metadata
            });
        } catch (err) {
            console.error('Failed to save score:', err);
        }
    };

    // Restart game
    const handleRestart = () => {
        setCurrentScore(0);
        setGameOverModal(null);
        setIsPaused(false);
        gameStartTimeRef.current = Date.now();
        gameService.clearProgress(slug).catch(() => {});
        hasTrackedGameOverRef.current = false;
        trackGameStart({
            slug,
            name: game?.title || game?.name || slug,
            category: game?.category || 'Educational'
        });
        setPlayKey(prev => prev + 1);
    };

    // Render active game engine
    const renderEngine = () => {
        const commonProps = {
            key: `${playKey}_${selectedTechnology}_${selectedDifficulty}`,
            technology: selectedTechnology,
            difficulty: selectedDifficulty,
            onGameOver: handleGameOver,
            onScoreUpdate: handleScoreUpdate,
            isPaused,
            isMuted
        };

        switch (slug) {
            // Coding Games
            case 'code-puzzle':
            case 'csharp-code-puzzle':
                return <CodePuzzleEngine {...commonProps} />;
            case 'find-the-bug':
            case 'find-the-bug-csharp':
                return <FindTheBugEngine {...commonProps} />;
            case 'output-predictor':
            case 'csharp-output-predictor':
            case 'csharp-oop-challenge':
            case 'csharp-collections-challenge':
            case 'csharp-linq-challenge':
            case 'csharp-exception-handling':
            case 'csharp-quiz-challenge':
            case 'quiz-challenge-csharp':
            case 'csharp-quiz':
                return <OutputPredictorEngine {...commonProps} gameSlug={slug} />;
            case 'code-scramble':
            case 'csharp-code-scramble':
                return <CodeScrambleEngine {...commonProps} />;
            case 'complete-the-code':
            case 'csharp-complete-the-code':
            case 'complete-the-code-csharp':
                return <CompleteTheCodeEngine {...commonProps} hideDifficultyFilter />;
            case 'missing-code':
            case 'csharp-missing-code':
                if (selectedTechnology === 'csharp' || slug === 'csharp-missing-code') {
                    return <CompleteTheCodeEngine {...commonProps} hideDifficultyFilter />;
                }
                return <MissingCodeEngine {...commonProps} />;
            case 'logic-builder':
            case 'csharp-logic-builder':
                return <LogicBuilderEngine {...commonProps} />;
            case 'sql-challenge':
                return <SqlChallengeEngine {...commonProps} />;
            case 'memory-match':
                return <CodingMemoryMatchEngine {...commonProps} />;

            // Typing Games
            case 'speed-typing':
            case 'csharp-speed-typing':
                return <SpeedTypingEngine {...commonProps} />;
            case 'code-typing':
            case 'csharp-code-typing':
                return <CodeTypingEngine {...commonProps} />;
            case 'sixty-second-challenge':
                return <SixtySecondChallengeEngine {...commonProps} />;
            case 'error-free-typing':
            case 'csharp-accuracy-challenge':
                return <ErrorFreeTypingEngine {...commonProps} />;
            case 'syntax-typing':
            case 'csharp-syntax-typing':
                return <SyntaxTypingEngine {...commonProps} />;
            case 'word-rain':
                return <WordRainEngine {...commonProps} />;

            default:
                return (
                    <div className="p-8 text-center text-[var(--foreground-muted)]">
                        <p className="text-base font-bold">Game engine loading...</p>
                    </div>
                );
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--page-bg)]">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-3 border-[#193D35] dark:border-emerald-400 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-semibold text-[var(--foreground-muted)]">Loading game challenge...</p>
                </div>
            </div>
        );
    }

    const activeGame = matchedGame || fallbackGame;
    if (!activeGame) return <NotFound />;

    const isTyping = activeGame.category === 'Typing Games';
    const isMissingCodePage =
        canonicalGameSlug === 'missing-code' ||
        cleanSlug === 'missing-code' ||
        cleanSlug === 'csharp-missing-code' ||
        cleanSlug === 'missing-code-csharp';

    return (
        <div
            ref={playerContainerRef}
            className={`min-h-screen text-[var(--foreground)] flex flex-col relative overflow-x-clip ${
                isMissingCodePage
                    ? 'bg-[#F5FAF7] dark:bg-[var(--page-bg)]'
                    : 'bg-[var(--page-bg)]'
            } ${
                isFullscreen ? 'fixed inset-0 z-50 p-4 sm:p-6 overflow-y-auto' : 'pt-20 pb-12 px-4 sm:px-6'
            }`}
        >
            {isMissingCodePage && !isFullscreen && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-400/12 blur-3xl dark:bg-emerald-500/10" />
                    <div className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-teal-300/15 blur-3xl dark:bg-teal-500/10" />
                </div>
            )}

            <main className="max-w-4xl mx-auto w-full flex-1 flex flex-col relative z-10">
                {/* Game Player Header */}
                {isMissingCodePage ? (
                    <header className="w-full bg-gradient-to-br from-[#193D35] via-[#13332C] to-[#0D2520] text-white border border-emerald-400/20 rounded-3xl p-4 sm:p-6 mb-4 shadow-xl shadow-emerald-950/15 relative overflow-hidden">
                        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-emerald-400/15 blur-2xl" />
                        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            {/* Left: Back link, Brand Mark, Title, Description */}
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 min-w-0 flex-1">
                                <div className="flex items-center gap-3 shrink-0">
                                    <Link
                                        to="/games"
                                        className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-all flex items-center gap-1.5 text-xs font-bold whitespace-nowrap"
                                        title="Back to Games Hub"
                                    >
                                        <ArrowLeft size={15} className="shrink-0" />
                                        <span>All Games</span>
                                    </Link>
                                    <BrandLogo
                                        variant="mark"
                                        size="lg"
                                        className="bg-white/95 dark:bg-white/95 border-white/30 shadow-md"
                                    />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-xl sm:text-2xl font-display font-black tracking-tight text-white truncate">
                                            {activeGame.title}
                                        </h1>
                                        <span className="shrink-0 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/35">
                                            {activeGame.badge || 'Featured'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-emerald-100/85 mt-1 line-clamp-2 leading-relaxed">
                                        {activeGame.description || `${activeGame.category} • Interactive Coding Challenge • ${selectedDifficulty || activeGame.difficulty || 'All Levels'}`}
                                    </p>
                                </div>
                            </div>

                            {/* Right: Score Panels & Controls HUD */}
                            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-3 shrink-0">
                                <div className="flex items-center gap-2 shrink-0">
                                    <div className="text-center px-3.5 py-2 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs min-w-[74px]">
                                        <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-200/80 block leading-tight">Score</span>
                                        <span className="text-base sm:text-lg font-mono font-black text-emerald-300 leading-tight">{currentScore}</span>
                                    </div>
                                    <div className="text-center px-3.5 py-2 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs min-w-[74px]">
                                        <span className="text-[9px] uppercase tracking-wider font-bold text-amber-200/80 block leading-tight">Best</span>
                                        <span className="text-base sm:text-lg font-mono font-black text-amber-300 leading-tight">{personalBest}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setIsPaused(!isPaused)}
                                        className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                                        title={isPaused ? 'Resume Game' : 'Pause Game'}
                                        aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
                                    >
                                        {isPaused ? <Play size={16} className="text-emerald-300 fill-emerald-300" /> : <Pause size={16} />}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleRestart}
                                        className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                                        title="Restart Game"
                                        aria-label="Restart Game"
                                    >
                                        <RotateCcw size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowInstructions(true)}
                                        className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                                        title="Instructions & Rules"
                                        aria-label="Game Instructions"
                                    >
                                        <Info size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleToggleSound}
                                        className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                                            isMuted
                                                ? 'bg-amber-400/20 text-amber-200 border-amber-300/40'
                                                : 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                                        }`}
                                        title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
                                        aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
                                    >
                                        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleToggleFavorite}
                                        className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                                            isFavorite
                                                ? 'bg-rose-500/25 text-rose-200 border-rose-300/40'
                                                : 'bg-white/10 hover:bg-white/20 border-white/15 text-white hover:text-rose-200'
                                        }`}
                                        title={isFavorite ? 'Favorited' : 'Add to favorites'}
                                        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                                    >
                                        <Heart size={16} className={isFavorite ? 'fill-rose-400 text-rose-400' : ''} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={toggleFullscreen}
                                        className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white hidden sm:flex items-center justify-center transition-colors cursor-pointer"
                                        title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                                        aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                                    >
                                        {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </header>
                ) : (
                    <header className="w-full flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-3 sm:p-4 mb-3.5 shadow-sm">
                        {/* Left: Exit & Title */}
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            <Link
                                to="/games"
                                className="px-3 py-2 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground)] transition-colors flex items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0"
                                title="Back to Games Hub"
                            >
                                <ArrowLeft size={15} className="shrink-0" />
                                <span className="hidden sm:inline">All Games</span>
                            </Link>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 min-w-0">
                                    <h1 className="text-base sm:text-lg font-black tracking-tight text-[var(--foreground)] truncate">
                                        {activeGame.title}
                                    </h1>
                                    {activeGame.badge && (
                                        <span className="shrink-0 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                                            {activeGame.badge}
                                        </span>
                                    )}
                                </div>
                                <p className="text-[11px] text-[var(--foreground-muted)] hidden sm:flex items-center gap-1.5 mt-0.5 truncate">
                                    {isTyping ? <Keyboard size={12} className="shrink-0 text-emerald-600 dark:text-emerald-400" /> : <Code2 size={12} className="shrink-0 text-emerald-600 dark:text-emerald-400" />}
                                    <span>{activeGame.category}</span>
                                    <span aria-hidden="true">&bull;</span>
                                    <span>{activeGame.category === 'Typing Games' ? 'Developer Typing Practice' : 'Interactive Coding Challenge'}</span>
                                    <span aria-hidden="true">&bull;</span>
                                    <span className="font-semibold text-[var(--foreground-secondary)]">{selectedDifficulty || activeGame.difficulty || 'All Levels'}</span>
                                </p>
                            </div>
                        </div>

                        {/* Middle: Scores */}
                        <div className="ml-auto flex items-center gap-2 shrink-0">
                            <div className="text-center px-3 py-1 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] min-w-[60px]">
                                <span className="text-[9px] uppercase font-bold text-[var(--foreground-muted)] block leading-tight">Score</span>
                                <span className="text-sm sm:text-base font-mono font-black text-emerald-600 dark:text-emerald-400 leading-tight">{currentScore}</span>
                            </div>
                            <div className="text-center px-3 py-1 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] min-w-[60px]">
                                <span className="text-[9px] uppercase font-bold text-[var(--foreground-muted)] block leading-tight">Best</span>
                                <span className="text-sm sm:text-base font-mono font-black text-amber-600 dark:text-amber-400 leading-tight">{personalBest}</span>
                            </div>
                        </div>

                        {/* Right: Controls HUD */}
                        <div className="flex w-full lg:w-auto items-center justify-end gap-1.5 shrink-0">
                            {/* Pause / Resume */}
                            <button
                                onClick={() => setIsPaused(!isPaused)}
                                className="p-2 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                                title={isPaused ? "Resume Game" : "Pause Game"}
                            >
                                {isPaused ? <Play size={16} className="text-emerald-500 fill-emerald-500" /> : <Pause size={16} />}
                            </button>

                            {/* Restart */}
                            <button
                                onClick={handleRestart}
                                className="p-2 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                                title="Restart Game"
                            >
                                <RotateCcw size={16} />
                            </button>

                            {/* Instructions */}
                            <button
                                onClick={() => setShowInstructions(true)}
                                className="p-2 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                                title="Instructions & Rules"
                            >
                                <Info size={16} />
                            </button>

                            {/* Sound Toggle */}
                            <button
                                onClick={handleToggleSound}
                                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                                    isMuted
                                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                        : 'bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
                                }`}
                                title={isMuted ? "Unmute Sound" : "Mute Sound"}
                            >
                                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                            </button>

                            {/* Favorite */}
                            <button
                                onClick={handleToggleFavorite}
                                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                                    isFavorite
                                        ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30'
                                        : 'bg-[var(--muted-bg)] text-[var(--foreground-muted)] hover:text-rose-500'
                                }`}
                                title={isFavorite ? "Favorited" : "Add to favorites"}
                            >
                                <Heart size={16} className={isFavorite ? "fill-rose-500" : ""} />
                            </button>

                            {/* Fullscreen */}
                            <button
                                onClick={toggleFullscreen}
                                className="p-2 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer hidden sm:block"
                                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                            >
                                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                            </button>
                        </div>
                    </header>
                )}

                {/* Technology & Difficulty Selector Bar */}
                <div
                    className={`w-full flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 mb-5 ${
                        isMissingCodePage
                            ? 'bg-white dark:bg-[var(--card-bg)] border border-emerald-950/10 dark:border-[var(--card-border)] shadow-sm'
                            : 'bg-[var(--card-bg)] border border-[var(--card-border)] px-3.5 py-2.5 mb-4 shadow-xs'
                    }`}
                >
                    {/* Technology Selector */}
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-[var(--foreground-muted)] flex items-center gap-1.5 whitespace-nowrap">
                            <Layers size={13} className="text-[#193D35] dark:text-emerald-400" /> Technology
                        </span>
                        <select
                            value={selectedTechnology}
                            onChange={(e) => handleTechChange(e.target.value)}
                            className={`text-xs font-bold px-3 py-1.5 rounded-xl border text-[var(--foreground)] focus:outline-hidden focus:border-emerald-600 cursor-pointer ${
                                isMissingCodePage
                                    ? 'bg-[#F4FAF7] dark:bg-[var(--muted-bg)] border-emerald-950/10 dark:border-[var(--card-border)]'
                                    : 'bg-[var(--muted-bg)] border-[var(--card-border)]'
                            }`}
                        >
                            <option value="all">All Technologies</option>
                            {supportedTechs.map(t => (
                                <option key={t.slug} value={t.slug}>
                                    {t.name}
                                </option>
                            ))}
                        </select>
                        {selectedTechnology !== 'all' && (
                            <span className="game-tech-badge">
                                <TechIcon slug={selectedTechnology} className="w-3.5 h-3.5" />
                                {supportedTechs.find(t => t.slug === selectedTechnology)?.name || selectedTechnology}
                            </span>
                        )}
                    </div>

                    {/* Difficulty Selector: Beginner, Intermediate, Advanced */}
                    <div className="flex max-w-full flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-[var(--foreground-muted)] mr-1">Difficulty</span>
                        {['All Levels', 'Beginner', 'Intermediate', 'Advanced'].map(diff => (
                            <button
                                key={diff}
                                onClick={() => handleDifficultyChange(diff)}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                                    selectedDifficulty === diff
                                        ? 'bg-[#193D35] dark:bg-emerald-500 text-white dark:text-stone-950 shadow-xs'
                                        : isMissingCodePage
                                        ? 'bg-[#F4FAF7] dark:bg-[var(--muted-bg)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-emerald-950/5'
                                        : 'bg-[var(--muted-bg)] text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
                                }`}
                            >
                                {diff}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Pause Overlay Notification */}
                {isPaused && (
                    <div className="mb-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs flex items-center justify-between">
                        <span>⏸️ <strong>Game Paused:</strong> Take a breath! Click Resume to continue.</span>
                        <button
                            onClick={() => setIsPaused(false)}
                            className="px-3 py-1 rounded-xl bg-amber-500 text-stone-950 font-bold hover:bg-amber-400 transition-colors cursor-pointer"
                        >
                            Resume
                        </button>
                    </div>
                )}

                {/* Active Game Engine Canvas/Viewport */}
                <section aria-label="Interactive Game Viewport" className="flex-1 flex flex-col justify-center items-center w-full">
                    <h2 className="sr-only">{activeGame.title} Interactive Challenge</h2>
                    <Suspense fallback={<div className="py-16 text-xs font-semibold text-[var(--foreground-muted)]">Loading game engine...</div>}>
                        {renderEngine()}
                    </Suspense>
                </section>

                {/* Contextual Links: Bridge Game with Tech Tracks & Guides */}
                {!isFullscreen && (
                    <aside
                        aria-label="Related Practice & Guides"
                        className={
                            isMissingCodePage
                                ? 'w-full mt-6 px-4 py-3 rounded-2xl bg-white dark:bg-[var(--card-bg)] border border-emerald-950/10 dark:border-[var(--card-border)] shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs'
                                : 'w-full mt-6 pt-5 border-t border-[var(--card-border)] flex flex-wrap items-center justify-between gap-3 text-xs'
                        }
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[var(--foreground-muted)] font-semibold">Related Tracks:</span>
                            {(() => {
                                const selectedTechObj = supportedTechs.find(t => t.slug === selectedTechnology);
                                const guide = resolveGameTechnologyGuide(selectedTechnology, selectedTechObj?.name);
                                return (
                                    <>
                                        <Link
                                            to={guide.to}
                                            className={`px-3 py-1.5 rounded-xl border font-bold text-[var(--foreground)] transition-all inline-flex items-center gap-1.5 ${
                                                isMissingCodePage
                                                    ? 'bg-[#F4FAF7] dark:bg-[var(--muted-bg)] border-emerald-900/10 dark:border-[var(--card-border)] hover:border-emerald-600/40 hover:-translate-y-0.5'
                                                    : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-emerald-500'
                                            }`}
                                        >
                                            {selectedTechnology && selectedTechnology !== 'all' ? (
                                                <TechIcon slug={selectedTechnology} className="w-3.5 h-3.5" />
                                            ) : (
                                                <Layers size={13} className="text-[#193D35] dark:text-emerald-400" />
                                            )}
                                            <span>{guide.label}</span>
                                        </Link>
                                        {guide.blogTo !== '/blog' && (
                                            <Link
                                                to={guide.blogTo}
                                                className={`px-3 py-1.5 rounded-xl border font-semibold text-[var(--foreground)] transition-all inline-flex items-center gap-1.5 ${
                                                    isMissingCodePage
                                                        ? 'bg-[#F4FAF7] dark:bg-[var(--muted-bg)] border-emerald-900/10 dark:border-[var(--card-border)] hover:border-[#193D35]/40 hover:-translate-y-0.5'
                                                        : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-[#193D35]'
                                                }`}
                                            >
                                                <BookOpen size={13} className="text-[#193D35] dark:text-emerald-400" />
                                                <span>Read: {guide.blogLabel}</span>
                                            </Link>
                                        )}
                                    </>
                                );
                            })()}
                            <Link
                                to="/blog"
                                className={`px-3 py-1.5 rounded-xl border text-[var(--foreground)] font-semibold transition-all inline-flex items-center gap-1.5 ${
                                    isMissingCodePage
                                        ? 'bg-[#F4FAF7] dark:bg-[var(--muted-bg)] border-emerald-900/10 dark:border-[var(--card-border)] hover:border-emerald-600/40 hover:-translate-y-0.5'
                                        : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-emerald-500'
                                }`}
                            >
                                <BookOpen size={13} className="text-[#193D35] dark:text-emerald-400" />
                                <span>Developer Tutorials</span>
                            </Link>
                        </div>
                        <Link
                            to="/leaderboard"
                            className={`font-bold inline-flex items-center gap-1.5 transition-all ${
                                isMissingCodePage
                                    ? 'px-3 py-1.5 rounded-xl bg-[#ECF7F2] dark:bg-emerald-500/15 text-[#193D35] dark:text-emerald-300 border border-emerald-900/10 dark:border-emerald-500/25 hover:bg-[#DFEFE7]'
                                    : 'text-emerald-500 dark:text-emerald-400 hover:underline'
                            }`}
                        >
                            <Trophy size={13} /> Global Leaderboard →
                        </Link>
                    </aside>
                )}

                {!isFullscreen && activeGame && (
                    <div className="w-full mt-6">
                        <FaqSection
                            id={`game-faq-${activeGame.slug}`}
                            title={`${activeGame.title} — Quick Answers & Practice Guide`}
                            faqs={getGameFaqs(activeGame)}
                            footerLink={{ label: 'Browse Programming Q&A', to: '/questions' }}
                            variant={isMissingCodePage ? 'mint' : 'default'}
                        />
                    </div>
                )}
            </main>

            {/* INSTRUCTIONS MODAL */}
            {showInstructions && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--card-border)]">
                            <h2 className="text-base font-black flex items-center gap-2">
                                <Info size={18} className="text-emerald-500" /> How to Play: {activeGame.title}
                            </h2>
                            <button
                                onClick={() => setShowInstructions(false)}
                                className="p-1 rounded-xl hover:bg-[var(--muted-bg)] text-[var(--foreground-muted)] transition-colors cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="space-y-4 text-xs text-[var(--foreground-secondary)] leading-relaxed">
                            <div>
                                <h3 className="font-bold text-[var(--foreground)] mb-1">Overview:</h3>
                                <p>{activeGame.description}</p>
                            </div>

                            <div>
                                <h3 className="font-bold text-[var(--foreground)] mb-1">Instructions:</h3>
                                <p>{activeGame.instructions}</p>
                            </div>

                            <div className="p-3 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                                <span className="font-bold text-[var(--foreground)] block mb-1">Category & Difficulty:</span>
                                <p>{activeGame.category} &bull; {activeGame.difficulty || 'All Levels'}</p>
                            </div>
                        </div>

                        <div className="pt-5 mt-4 border-t border-[var(--card-border)] flex justify-end">
                            <button
                                onClick={() => setShowInstructions(false)}
                                className="game-btn-primary"
                            >
                                Got it, Let's Play!
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* GAME OVER MODAL */}
            {gameOverModal && (
                <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white flex items-center justify-center mx-auto mb-4 shadow-xl shadow-indigo-500/30">
                            <Trophy size={32} />
                        </div>

                        <h2 className="text-xl font-black mb-1">Challenge Complete!</h2>
                        <p className="text-xs text-[var(--foreground-muted)] mb-5">
                            Great job solving this challenge in <strong>{activeGame.title}</strong>
                        </p>

                        {/* Score Box */}
                        <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] mb-5">
                            <span className="text-[10px] uppercase font-bold text-[var(--foreground-muted)] block mb-0.5">Final Score</span>
                            <span className="text-3xl font-mono font-black text-emerald-600 dark:text-emerald-400">{gameOverModal.score} pts</span>

                            {gameOverModal.wpm > 0 && (
                                <p className="text-xs text-indigo-400 font-bold mt-1">
                                    Speed: {gameOverModal.wpm} WPM &bull; Accuracy: {gameOverModal.accuracy || 100}%
                                </p>
                            )}

                            {gameOverModal.isNewHigh && (
                                <div className="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold">
                                    <Sparkles size={12} /> New Personal Best!
                                </div>
                            )}
                        </div>

                        {!user && (
                            <p className="text-[11px] text-amber-500 bg-amber-500/10 p-2.5 rounded-xl mb-5">
                                💡 Sign in to save your personal records and climb the global leaderboards!
                            </p>
                        )}

                        {/* Actions */}
                        <div className="flex flex-col gap-2.5">
                            <button
                                onClick={handleRestart}
                                className="game-btn-primary w-full py-3"
                            >
                                <RotateCcw size={14} /> Play Again
                            </button>
                            <Link
                                to="/games"
                                className="game-btn-secondary w-full py-3"
                            >
                                Back to All Games
                            </Link>
                            {selectedTechnology && selectedTechnology !== 'all' && (() => {
                                const selectedTechObj = supportedTechs.find(t => t.slug === selectedTechnology);
                                const guide = resolveGameTechnologyGuide(selectedTechnology, selectedTechObj?.name);
                                return (
                                    <Link
                                        to={guide.to}
                                        className="text-xs text-center text-emerald-500 dark:text-emerald-400 font-bold hover:underline mt-1"
                                    >
                                        {guide.label} →
                                    </Link>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GamePlayer;
