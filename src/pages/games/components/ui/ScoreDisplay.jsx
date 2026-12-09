import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * Displays live Current Score and Personal Best pills in the dark emerald GameHeader.
 */
export const ScoreDisplay = ({ score = 0, bestScore = 0 }) => {
    const shouldReduceMotion = useReducedMotion();

    return (
        <div className="flex items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-lg bg-[#003224] border border-[#15503E] flex items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-[#C2FDE4]">
                    SCORE
                </span>
                <motion.span
                    key={score}
                    initial={shouldReduceMotion ? false : { scale: 1.18 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="font-mono text-sm font-bold text-[#99D3BA] tabular-nums"
                >
                    {score}
                </motion.span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-[#003224] border border-[#15503E] flex items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-[#C2FDE4]">
                    BEST
                </span>
                <motion.span
                    key={bestScore}
                    initial={shouldReduceMotion ? false : { scale: 1.15 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="font-mono text-sm font-bold text-[#F4C983] tabular-nums"
                >
                    {bestScore}
                </motion.span>
            </div>
        </div>
    );
};

export default ScoreDisplay;
