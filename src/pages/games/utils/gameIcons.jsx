import React from 'react';
import {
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

function resolveGameIcon(slug) {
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

export const GameBadgeIcon = ({ slug, size = 20, strokeWidth = 2.2, className = '' }) => {
    const IconComp = resolveGameIcon(slug);
    return React.createElement(IconComp, { size, strokeWidth, className });
};

export default GameBadgeIcon;
