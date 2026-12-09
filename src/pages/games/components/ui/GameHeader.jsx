import React from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowLeft,
    Maximize2,
    Minimize2,
    Play,
    Pause,
    RotateCcw,
    Heart,
    Info,
    Volume2,
    VolumeX,
    Puzzle,
    FileCode2,
    Bug,
    Terminal,
    Shuffle,
    Cpu,
    Database,
    Grid2x2,
    Gauge,
    Keyboard,
    Timer,
    ShieldCheck,
    Braces,
    CloudRain,
    Sparkles,
    Gamepad2
} from 'lucide-react';
import ScoreDisplay from './ScoreDisplay';

const GAME_ICON_MAP = {
    'code-puzzle': Puzzle,
    'missing-code': FileCode2,
    'complete-the-code': FileCode2,
    'find-the-bug': Bug,
    'output-predictor': Terminal,
    'code-scramble': Shuffle,
    'logic-builder': Cpu,
    'sql-challenge': Database,
    'memory-match': Grid2x2,
    'speed-typing': Gauge,
    'code-typing': Keyboard,
    'sixty-second-challenge': Timer,
    'error-free-typing': ShieldCheck,
    'syntax-typing': Braces,
    'word-rain': CloudRain,
    'csharp-oop-challenge': Sparkles,
    'csharp-collections-challenge': Sparkles,
    'csharp-linq-challenge': Sparkles,
    'csharp-exception-handling': Bug,
    'csharp-quiz-challenge': Sparkles
};

export function getGameIconComponent(slug) {
    const clean = String(slug || '').toLowerCase().trim();
    if (GAME_ICON_MAP[clean]) return GAME_ICON_MAP[clean];
    if (clean.includes('puzzle')) return Puzzle;
    if (clean.includes('bug')) return Bug;
    if (clean.includes('output')) return Terminal;
    if (clean.includes('scramble')) return Shuffle;
    if (clean.includes('missing') || clean.includes('complete')) return FileCode2;
    if (clean.includes('logic')) return Cpu;
    if (clean.includes('sql')) return Database;
    if (clean.includes('memory')) return Grid2x2;
    if (clean.includes('speed-typing')) return Gauge;
    if (clean.includes('code-typing')) return Keyboard;
    if (clean.includes('sixty') || clean.includes('60')) return Timer;
    if (clean.includes('error-free') || clean.includes('accuracy')) return ShieldCheck;
    if (clean.includes('syntax')) return Braces;
    if (clean.includes('rain')) return CloudRain;
    if (clean.includes('csharp')) return Sparkles;
    return Gamepad2;
}

/**
 * Consistent dark emerald gaming header shared across all Hangbug games.
 */
export const GameHeader = ({
    game,
    canonicalSlug,
    score = 0,
    bestScore = 0,
    isPaused = false,
    isMuted = false,
    isFavorite = false,
    isFullscreen = false,
    onTogglePause,
    onRestart,
    onShowInstructions,
    onToggleSound,
    onToggleFavorite,
    onToggleFullscreen
}) => {
    const GameIcon = getGameIconComponent(canonicalSlug || game?.slug);
    const badgeLabel = game?.badge || (game?.isFeatured ? 'Featured' : null);

    return (
        <header className="bg-[#0C4A38] text-[#C2FDE4] border-b border-[#003224]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <Link
                        to="/games"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#003224] text-white hover:bg-[#15503E] border border-[#15503E] transition-colors shrink-0 text-xs font-semibold"
                        title="Back to All Games"
                    >
                        <ArrowLeft size={15} className="shrink-0" aria-hidden="true" />
                        <span>All Games</span>
                    </Link>

                    <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                            className="w-10 h-10 rounded-xl bg-white text-[#003224] flex items-center justify-center shrink-0 shadow-xs"
                            aria-hidden="true"
                        >
                            <GameIcon size={20} strokeWidth={2.2} />
                        </div>

                        <div className="flex flex-col min-w-0 flex-1">
                            <div className="flex items-center gap-2 min-w-0">
                                <h1 className="text-base sm:text-xl font-display font-bold text-white truncate">
                                    {game?.title || 'Interactive Game'}
                                </h1>
                                {badgeLabel && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#99D3BA] text-[#002116] text-[11px] font-bold shrink-0">
                                        {badgeLabel}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-[#C2FDE4] truncate">
                                {game?.description || 'Interactive developer coding and typing challenge.'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0">
                    <ScoreDisplay score={score} bestScore={bestScore} />

                    <div className="flex items-center gap-1.5 ml-auto sm:ml-0">
                        <button
                            type="button"
                            onClick={onTogglePause}
                            aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
                            aria-pressed={isPaused}
                            title={isPaused ? 'Resume Game' : 'Pause Game'}
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors cursor-pointer ${
                                isPaused
                                    ? 'bg-[#15503E] text-[#99D3BA] ring-1 ring-[#99D3BA]/60'
                                    : 'bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E]'
                            }`}
                        >
                            {isPaused ? <Play size={15} className="text-[#99D3BA] fill-[#99D3BA]" /> : <Pause size={15} />}
                        </button>

                        <button
                            type="button"
                            onClick={onRestart}
                            aria-label="Restart Game"
                            title="Restart Game"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E] transition-colors cursor-pointer"
                        >
                            <RotateCcw size={15} />
                        </button>

                        <button
                            type="button"
                            onClick={onShowInstructions}
                            aria-label="Game Instructions"
                            title="Instructions & Rules"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E] transition-colors cursor-pointer"
                        >
                            <Info size={15} />
                        </button>

                        <button
                            type="button"
                            onClick={onToggleSound}
                            aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
                            aria-pressed={isMuted}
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
                            onClick={onToggleFavorite}
                            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                            aria-pressed={isFavorite}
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
                            onClick={onToggleFullscreen}
                            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                            aria-pressed={isFullscreen}
                            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors cursor-pointer ${
                                isFullscreen
                                    ? 'bg-[#15503E] text-[#99D3BA] ring-1 ring-[#99D3BA]/60'
                                    : 'bg-[#003224] text-[#C2FDE4] hover:bg-[#15503E]'
                            }`}
                        >
                            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default GameHeader;
