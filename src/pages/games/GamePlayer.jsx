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
    BookOpen,
    HelpCircle,
    ArrowRight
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

    const missingCodeSidebarExtras = isMissingCodePage && !isFullscreen ? (
        <div className="flex flex-col gap-4">
            {/* Collapsible Practice Guide & Quick Answers */}
            {(() => {
                const faqs = getGameFaqs(activeGame);
                if (!Array.isArray(faqs) || faqs.length === 0) return null;
                return (
                    <details className="rounded-xl bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] group overflow-hidden">
                        <summary className="flex items-center justify-between gap-3 px-5 py-4 cursor-pointer list-none select-none">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <HelpCircle size={20} className="text-[#003224] dark:text-[#99D3BA] shrink-0" aria-hidden="true" />
                                <div className="flex flex-col min-w-0">
                                    <span className="text-sm font-bold text-[#191C1B] dark:text-[#E1E3E0]">
                                        Practice Guide &amp; Quick Answers
                                    </span>
                                    <span className="text-xs text-[#404944] dark:text-[#C0C9C3]">
                                        How syntax recall and verification work
                                    </span>
                                </div>
                            </div>
                            <ChevronDown size={18} className="text-[#404944] dark:text-[#C0C9C3] shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                        </summary>

                        <div className="px-5 pb-5 pt-3 border-t border-[#C0C9C3] dark:border-[#404944] flex flex-col gap-3">
                            <div className="flex flex-col gap-2">
                                {faqs.map((item) => (
                                    <div key={item.question} className="p-3.5 rounded-lg bg-[#F2F4F1] dark:bg-[#1D201F] flex flex-col gap-1">
                                        <h3 className="text-xs sm:text-[13px] font-bold text-[#191C1B] dark:text-[#E1E3E0]">
                                            {item.question}
                                        </h3>
                                        <p className="text-xs text-[#404944] dark:text-[#C0C9C3] leading-relaxed">
                                            {item.answer}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <Link
                                to="/questions"
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#003224] dark:text-[#99D3BA] hover:underline self-start"
                            >
                                <span>Browse Programming Q&amp;A</span>
                                <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                        </div>
                    </details>
                );
            })()}

            {/* Related Tracks */}
            <aside aria-label="Related Practice & Guides" className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-[#404944] dark:text-[#C0C9C3] mr-1">Related Tracks</span>
                {(() => {
                    const selectedTechObj = supportedTechs.find(t => t.slug === selectedTechnology);
                    const guide = resolveGameTechnologyGuide(selectedTechnology, selectedTechObj?.name);
                    return (
                        <>
                            <Link
                                to={guide.to}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors"
                            >
                                {selectedTechnology && selectedTechnology !== 'all' ? (
                                    <TechIcon slug={selectedTechnology} className="w-3.5 h-3.5" />
                                ) : (
                                    <Layers size={14} className="text-[#003224] dark:text-[#99D3BA]" />
                                )}
                                <span>{guide.label}</span>
                            </Link>
                            {guide.blogTo !== '/blog' && (
                                <Link
                                    to={guide.blogTo}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors"
                                >
                                    <BookOpen size={14} className="text-[#003224] dark:text-[#99D3BA]" />
                                    <span>Read: {guide.blogLabel}</span>
                                </Link>
                            )}
                        </>
                    );
                })()}
                <Link
                    to="/blog"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors"
                >
                    <BookOpen size={14} className="text-[#003224] dark:text-[#99D3BA]" />
                    <span>Developer Tutorials</span>
                </Link>
                <Link
                    to="/leaderboard"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors"
                >
                    <Trophy size={14} className="text-[#003224] dark:text-[#99D3BA]" />
                    <span>Global Leaderboard</span>
                </Link>
            </aside>
        </div>
    ) : null;

    // Render active game engine with optional workspace mode for Missing Code
    const renderWorkspaceEngine = () => {
        const engineProps = {
            key: `${playKey}_${selectedTechnology}_${selectedDifficulty}`,
            technology: selectedTechnology,
            difficulty: selectedDifficulty,
            onGameOver: handleGameOver,
            onScoreUpdate: handleScoreUpdate,
            isPaused,
            isMuted
        };

        if (isMissingCodePage) {
            if (selectedTechnology === 'csharp' || slug === 'csharp-missing-code') {
                return (
                    <CompleteTheCodeEngine
                        {...engineProps}
                        hideDifficultyFilter
                        workspaceMode
                        sidebarExtras={missingCodeSidebarExtras}
                    />
                );
            }
            return (
                <MissingCodeEngine
                    {...engineProps}
                    workspaceMode
                    sidebarExtras={missingCodeSidebarExtras}
                />
            );
        }

        return renderEngine();
    };

    if (isMissingCodePage) {
        return (
            <div
                ref={playerContainerRef}
                className={`min-h-screen flex flex-col bg-[#F8FAF6] dark:bg-[#111412] text-[#191C1B] dark:text-[#E1E3E0] overflow-x-clip ${
                    isFullscreen ? 'fixed inset-0 z-50 overflow-y-auto' : 'pt-16'
                }`}
            >
                {/* Edge-to-Edge Top Game Header */}
                <header className="bg-[#0C4A38] text-[#C2FDE4] border-b border-[#003224]">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                            <Link
                                to="/games"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#003224] text-white hover:bg-[#15503E] transition-colors shrink-0 text-xs font-semibold"
                                title="Back to Games Hub"
                            >
                                <ArrowLeft size={15} className="shrink-0" />
                                <span>All Games</span>
                            </Link>

                            <div className="flex items-center gap-3 min-w-0">
                                <BrandLogo
                                    variant="mark"
                                    size="md"
                                    className="bg-white dark:bg-white border-none rounded-md shadow-xs"
                                />
                                <div className="flex flex-col min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-lg sm:text-xl font-display font-bold text-white whitespace-nowrap truncate">
                                            {activeGame.title}
                                        </h1>
                                        <span className="px-2 py-0.5 rounded-full bg-[#99D3BA] text-[#002116] text-[11px] font-bold shrink-0">
                                            {activeGame.badge || 'Featured'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#C2FDE4] truncate">
                                        {activeGame.description || 'Fill in missing keywords, expressions, and syntax tokens to complete defective code.'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0 ml-auto">
                            <div className="flex items-center gap-2">
                                <div className="px-3 py-1 rounded-lg bg-[#003224] flex items-center gap-2">
                                    <span className="text-[11px] font-semibold tracking-wider text-[#C2FDE4]">SCORE</span>
                                    <span className="font-mono text-sm font-bold text-[#99D3BA] tabular-nums">{currentScore}</span>
                                </div>
                                <div className="px-3 py-1 rounded-lg bg-[#003224] flex items-center gap-2">
                                    <span className="text-[11px] font-semibold tracking-wider text-[#C2FDE4]">BEST</span>
                                    <span className="font-mono text-sm font-bold text-[#F4C983] tabular-nums">{personalBest}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setIsPaused(!isPaused)}
                                    aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
                                    title={isPaused ? 'Resume Game' : 'Pause Game'}
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E] transition-colors cursor-pointer"
                                >
                                    {isPaused ? <Play size={15} className="text-[#99D3BA] fill-[#99D3BA]" /> : <Pause size={15} />}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleRestart}
                                    aria-label="Restart Game"
                                    title="Restart Game"
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E] transition-colors cursor-pointer"
                                >
                                    <RotateCcw size={15} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowInstructions(true)}
                                    aria-label="Game Instructions"
                                    title="Instructions & Rules"
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E] transition-colors cursor-pointer"
                                >
                                    <Info size={15} />
                                </button>
                                <button
                                    type="button"
                                    onClick={handleToggleSound}
                                    aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
                                    title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
                                    className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors cursor-pointer ${
                                        isMuted
                                            ? 'bg-amber-400/20 text-[#F4C983]'
                                            : 'bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E]'
                                    }`}
                                >
                                    {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleToggleFavorite}
                                    aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                                    title={isFavorite ? 'Favorited' : 'Add to favorites'}
                                    className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors cursor-pointer ${
                                        isFavorite
                                            ? 'bg-[#65322C] text-[#FFB4AA]'
                                            : 'bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E]'
                                    }`}
                                >
                                    <Heart size={15} className={isFavorite ? 'fill-[#FFB4AA]' : ''} />
                                </button>
                                <button
                                    type="button"
                                    onClick={toggleFullscreen}
                                    aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                                    title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                                    className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E] transition-colors cursor-pointer"
                                >
                                    {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Edge-to-Edge Technology & Difficulty Filter Bar */}
                <nav aria-label="Challenge filters" className="bg-white dark:bg-[#191C1B] border-b border-[#C0C9C3] dark:border-[#404944]">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-1.5 text-[#404944] dark:text-[#C0C9C3]">
                                <Layers size={16} aria-hidden="true" />
                                <label htmlFor="workspace-tech-select" className="text-xs font-semibold">Technology</label>
                            </div>
                            <select
                                id="workspace-tech-select"
                                value={selectedTechnology}
                                onChange={(e) => handleTechChange(e.target.value)}
                                className="px-3 py-1.5 rounded-lg bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] text-xs font-semibold text-[#191C1B] dark:text-[#E1E3E0] focus:outline-none focus:ring-2 focus:ring-[#003224] dark:focus:ring-[#99D3BA] cursor-pointer"
                            >
                                <option value="all">All Technologies</option>
                                {supportedTechs.map(t => (
                                    <option key={t.slug} value={t.slug}>
                                        {t.name}
                                    </option>
                                ))}
                            </select>
                            {selectedTechnology !== 'all' && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D0E8DC] dark:bg-[#364B42] text-[#152B22] dark:text-[#D0E8DC] font-mono text-xs font-semibold">
                                    <TechIcon slug={selectedTechnology} className="w-3.5 h-3.5" />
                                    {supportedTechs.find(t => t.slug === selectedTechnology)?.name || selectedTechnology}
                                </span>
                            )}
                        </div>

                        <div className="flex max-w-full flex-wrap items-center gap-2" role="group" aria-label="Difficulty filter">
                            <span className="text-xs font-semibold text-[#404944] dark:text-[#C0C9C3] mr-1">Difficulty</span>
                            {['All Levels', 'Beginner', 'Intermediate', 'Advanced'].map(diff => (
                                <button
                                    key={diff}
                                    type="button"
                                    onClick={() => handleDifficultyChange(diff)}
                                    aria-pressed={selectedDifficulty === diff}
                                    className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                                        selectedDifficulty === diff
                                            ? 'bg-[#003224] text-white dark:bg-[#99D3BA] dark:text-[#003829]'
                                            : 'bg-white dark:bg-[#191C1B] text-[#404944] dark:text-[#C0C9C3] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29]'
                                    }`}
                                >
                                    {diff}
                                </button>
                            ))}
                        </div>
                    </div>
                </nav>

                {/* Main Split-Pane Workspace */}
                <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col">
                    {isPaused && (
                        <div className="mb-5 p-3.5 rounded-xl bg-amber-500/12 border border-amber-500/30 text-amber-800 dark:text-[#F4C983] text-xs flex items-center justify-between">
                            <span>⏸️ <strong>Game Paused:</strong> Take a breath! Click Resume to continue.</span>
                            <button
                                type="button"
                                onClick={() => setIsPaused(false)}
                                className="px-3 py-1 rounded-lg bg-[#003224] text-white dark:bg-[#99D3BA] dark:text-[#003829] font-bold cursor-pointer"
                            >
                                Resume
                            </button>
                        </div>
                    )}

                    <section aria-label="Interactive Game Workspace" className="w-full flex-1">
                        <Suspense fallback={<div className="py-16 text-center text-xs font-semibold text-[#404944] dark:text-[#C0C9C3]">Loading workspace...</div>}>
                            {renderWorkspaceEngine()}
                        </Suspense>
                    </section>
                </main>

                {/* Shared Modals rendered below */}
                {showInstructions && (
                    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] rounded-2xl p-6 max-w-md w-full shadow-2xl">
                            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#C0C9C3] dark:border-[#404944]">
                                <h2 className="text-base font-black flex items-center gap-2 text-[#191C1B] dark:text-[#E1E3E0]">
                                    <Info size={18} className="text-[#003224] dark:text-[#99D3BA]" /> How to Play: {activeGame.title}
                                </h2>
                                <button
                                    onClick={() => setShowInstructions(false)}
                                    className="p-1 rounded-xl hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-[#404944] dark:text-[#C0C9C3] transition-colors cursor-pointer"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                            <div className="space-y-4 text-xs text-[#404944] dark:text-[#C0C9C3] leading-relaxed">
                                <div>
                                    <h3 className="font-bold text-[#191C1B] dark:text-[#E1E3E0] mb-1">Overview:</h3>
                                    <p>{activeGame.description}</p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-[#191C1B] dark:text-[#E1E3E0] mb-1">Instructions:</h3>
                                    <p>{activeGame.instructions}</p>
                                </div>
                                <div className="p-3 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                                    <span className="font-bold text-[#191C1B] dark:text-[#E1E3E0] block mb-1">Category &amp; Difficulty:</span>
                                    <p>{activeGame.category} &bull; {activeGame.difficulty || 'All Levels'}</p>
                                </div>
                            </div>
                            <div className="pt-5 mt-4 border-t border-[#C0C9C3] dark:border-[#404944] flex justify-end">
                                <button
                                    onClick={() => setShowInstructions(false)}
                                    className="px-5 py-2.5 rounded-lg bg-[#003224] hover:bg-[#0C4A38] text-white dark:bg-[#99D3BA] dark:text-[#003829] text-xs font-bold cursor-pointer transition-colors"
                                >
                                    Got it, Let's Play!
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {gameOverModal && (
                    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] rounded-2xl p-6 sm:p-8 max-w-md w-full text-center shadow-2xl">
                            <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 ${
                                gameOverModal.isNewHighScore
                                    ? 'bg-[#F4C983]/25 text-[#8C5E00] dark:text-[#F4C983] border border-[#F4C983]/50'
                                    : 'bg-[#D0E8DC] text-[#003224] border border-[#99D3BA]'
                            }`}>
                                {gameOverModal.isNewHighScore ? <Trophy size={32} /> : <Sparkles size={32} />}
                            </div>
                            <h2 className="text-2xl font-display font-bold text-[#191C1B] dark:text-[#E1E3E0] mb-1">
                                {gameOverModal.isNewHighScore ? 'New High Score!' : 'Challenge Complete!'}
                            </h2>
                            <p className="text-xs text-[#404944] dark:text-[#C0C9C3] mb-6">
                                {gameOverModal.isGuest
                                    ? 'Sign in to save your scores permanently to the global leaderboard.'
                                    : 'Score verified and synced to your Hangbug profile!'}
                            </p>
                            <div className="grid grid-cols-2 gap-3 mb-6">
                                <div className="p-3.5 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                                    <span className="text-[10px] uppercase font-bold text-[#404944] dark:text-[#C0C9C3] block mb-1">Final Score</span>
                                    <span className="text-2xl font-mono font-black text-[#003224] dark:text-[#99D3BA]">{gameOverModal.score}</span>
                                </div>
                                <div className="p-3.5 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944]">
                                    <span className="text-[10px] uppercase font-bold text-[#404944] dark:text-[#C0C9C3] block mb-1">Accuracy</span>
                                    <span className="text-2xl font-mono font-black text-[#191C1B] dark:text-[#E1E3E0]">{gameOverModal.accuracy || 100}%</span>
                                </div>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    onClick={handleRestart}
                                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#003224] hover:bg-[#0C4A38] text-white dark:bg-[#99D3BA] dark:text-[#003829] text-xs font-bold transition-colors cursor-pointer"
                                >
                                    <RotateCcw size={15} /> Play Again
                                </button>
                                <button
                                    onClick={() => navigate('/games')}
                                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] text-xs font-bold cursor-pointer"
                                >
                                    All Games
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div
            ref={playerContainerRef}
            className={`min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col ${
                isFullscreen ? 'fixed inset-0 z-50 p-4 sm:p-6 overflow-y-auto' : 'pt-20 pb-12 px-4 sm:px-6'
            }`}
        >
            <main className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
                {/* Game Player Header */}
                <header className="w-full flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-3 sm:p-4 mb-3.5 shadow-sm">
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

                    <div className="flex w-full lg:w-auto items-center justify-end gap-1.5 shrink-0">
                        <button
                            onClick={() => setIsPaused(!isPaused)}
                            className="p-2 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                            title={isPaused ? "Resume Game" : "Pause Game"}
                        >
                            {isPaused ? <Play size={16} className="text-emerald-500 fill-emerald-500" /> : <Pause size={16} />}
                        </button>
                        <button
                            onClick={handleRestart}
                            className="p-2 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                            title="Restart Game"
                        >
                            <RotateCcw size={16} />
                        </button>
                        <button
                            onClick={() => setShowInstructions(true)}
                            className="p-2 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                            title="Instructions & Rules"
                        >
                            <Info size={16} />
                        </button>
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
                        <button
                            onClick={toggleFullscreen}
                            className="p-2 rounded-xl bg-[var(--muted-bg)] hover:bg-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer hidden sm:block"
                            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                        >
                            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                        </button>
                    </div>
                </header>

                {/* Technology & Difficulty Selector Bar */}
                <div className="w-full flex flex-wrap items-center justify-between gap-3 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl px-3.5 py-2.5 mb-4 shadow-xs">
                    <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-[var(--foreground-muted)] flex items-center gap-1.5 whitespace-nowrap">
                            <Layers size={13} className="text-emerald-600 dark:text-emerald-400" /> Technology
                        </span>
                        <select
                            value={selectedTechnology}
                            onChange={(e) => handleTechChange(e.target.value)}
                            className="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] text-[var(--foreground)] focus:outline-hidden focus:border-emerald-500 cursor-pointer"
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

                    <div className="flex max-w-full flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-[var(--foreground-muted)] mr-1">Difficulty</span>
                        {['All Levels', 'Beginner', 'Intermediate', 'Advanced'].map(diff => (
                            <button
                                key={diff}
                                onClick={() => handleDifficultyChange(diff)}
                                className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                                    selectedDifficulty === diff
                                        ? 'bg-[#193D35] dark:bg-emerald-500 text-white dark:text-stone-950 shadow-xs'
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
                    <aside aria-label="Related Practice & Guides" className="w-full mt-6 pt-5 border-t border-[var(--card-border)] flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[var(--foreground-muted)] font-semibold">Related Tracks:</span>
                            {(() => {
                                const selectedTechObj = supportedTechs.find(t => t.slug === selectedTechnology);
                                const guide = resolveGameTechnologyGuide(selectedTechnology, selectedTechObj?.name);
                                return (
                                    <>
                                        <Link
                                            to={guide.to}
                                            className="px-2.5 py-1 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-emerald-500 font-bold text-[var(--foreground)] transition-colors inline-flex items-center gap-1"
                                        >
                                            {selectedTechnology && selectedTechnology !== 'all' && <TechIcon slug={selectedTechnology} className="w-3.5 h-3.5" />}
                                            <span>{guide.label}</span>
                                        </Link>
                                        {guide.blogTo !== '/blog' && (
                                            <Link
                                                to={guide.blogTo}
                                                className="px-2.5 py-1 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] font-semibold text-[var(--foreground)] transition-colors"
                                            >
                                                Read: {guide.blogLabel}
                                            </Link>
                                        )}
                                    </>
                                );
                            })()}
                            <Link
                                to="/blog"
                                className="px-2.5 py-1 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-emerald-500 text-[var(--foreground)] font-semibold transition-colors"
                            >
                                Developer Tutorials
                            </Link>
                        </div>
                        <Link
                            to="/leaderboard"
                            className="text-emerald-500 dark:text-emerald-400 font-bold hover:underline inline-flex items-center gap-1"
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
