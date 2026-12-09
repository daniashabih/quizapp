import React from 'react';
import { CheckCircle2, XCircle, Lightbulb } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * Unified feedback banner for correct, incorrect, or revealed challenge states.
 */
export const GameFeedback = ({
    status, // 'correct' | 'incorrect' | 'revealed' | 'info'
    title,
    message,
    codeFix = null,
    codeFixLabel = 'Recommended Fix',
    actionLabel = null,
    onAction = null,
    variant = 'dark', // 'dark' (inside #0C1512 IDE) | 'surface'
    className = ''
}) => {
    const shouldReduceMotion = useReducedMotion();
    if (!status) return null;

    const isCorrect = status === 'correct';
    const isRevealed = status === 'revealed' || status === 'info';

    const styleClass = isCorrect
        ? 'bg-[#15503E] text-white border-[#99D3BA]'
        : isRevealed
        ? variant === 'dark'
            ? 'bg-[#2C2412] text-[#F4C983] border-[#F4C983]/50'
            : 'bg-amber-500/12 text-amber-900 dark:text-[#F4C983] border-amber-500/40'
        : 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]';

    const IconComponent = isCorrect ? CheckCircle2 : isRevealed ? Lightbulb : XCircle;
    const iconColor = isCorrect
        ? 'text-[#99D3BA]'
        : isRevealed
        ? 'text-[#F4C983]'
        : 'text-[#BA1A1A]';

    return (
        <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className={`px-4 py-3 rounded-xl border flex flex-col gap-1.5 text-xs leading-relaxed ${styleClass} ${className}`}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold">
                    <IconComponent size={18} className={`${iconColor} shrink-0`} aria-hidden="true" />
                    <span>{title}</span>
                </div>
                {actionLabel && onAction && (
                    <button
                        type="button"
                        onClick={onAction}
                        className="px-3 py-1 rounded-lg bg-[#93000A] text-white hover:opacity-90 text-[11px] font-bold transition-opacity cursor-pointer shrink-0"
                    >
                        {actionLabel}
                    </button>
                )}
            </div>

            {message && (
                <p className="pl-6 opacity-95">
                    {message}
                </p>
            )}

            {codeFix && (
                <div className="ml-6 mt-1 p-2.5 rounded-lg bg-[#0C1512] border border-[#15503E] font-mono text-xs text-[#99D3BA] overflow-x-auto">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#7EB7A0] block mb-1">
                        {codeFixLabel}
                    </span>
                    <code>{codeFix}</code>
                </div>
            )}
        </motion.div>
    );
};

export default GameFeedback;
