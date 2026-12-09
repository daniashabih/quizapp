import React, { useState } from 'react';
import { HelpCircle, Lightbulb, Flame } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import TechIcon from '../TechIcon';
import ProgressIndicator from './ProgressIndicator';

/**
 * Left-column challenge briefing card matching the Missing Code design language.
 */
export const ChallengeInfoPanel = ({
    challengeNumber = 1,
    totalChallenges = 1,
    technologySlug = 'general',
    technologyName = 'Code',
    difficulty = 'All Levels',
    points = 100,
    title,
    description,
    progressLabel = 'Challenge',
    progressPercent,
    score = 0,
    scoreLabel,
    streak = 0,
    statusBadge = null,
    metrics = null,
    extraControls = null,
    hint = null,
    hintDefaultOpen = false
}) => {
    const [showHint, setShowHint] = useState(hintDefaultOpen);
    const shouldReduceMotion = useReducedMotion();
    const cleanTech = String(technologySlug || 'general').toLowerCase().trim();

    return (
        <article className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] shadow-xs flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-[#404944] dark:text-[#C0C9C3] tabular-nums font-semibold">
                        #{String(challengeNumber).padStart(2, '0')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D0E8DC] dark:bg-[#364B42] text-[#152B22] dark:text-[#D0E8DC] text-xs font-semibold">
                        {cleanTech && cleanTech !== 'general' && cleanTech !== 'all' ? (
                            <TechIcon slug={cleanTech} className="w-3.5 h-3.5" />
                        ) : (
                            <HelpCircle size={12} aria-hidden="true" />
                        )}
                        <span>{technologyName || 'Code'}</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] text-xs font-semibold text-[#404944] dark:text-[#C0C9C3]">
                        {difficulty || 'All Levels'}
                    </span>
                    {statusBadge}
                </div>

                <div className="flex items-center gap-2">
                    {streak >= 2 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-[#F4C983] text-[11px] font-bold">
                            <Flame size={11} aria-hidden="true" /> {streak}x
                        </span>
                    )}
                    {points !== null && points !== undefined && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] font-mono text-xs text-[#003224] dark:text-[#99D3BA] tabular-nums font-semibold">
                            +{points} pts
                        </span>
                    )}
                </div>
            </div>

            <header className="flex flex-col gap-1.5">
                <h2 className="text-xl sm:text-2xl font-display font-bold text-[#191C1B] dark:text-[#E1E3E0] leading-snug">
                    {title}
                </h2>
                {description && (
                    <p className="text-sm text-[#404944] dark:text-[#C0C9C3] leading-relaxed">
                        {description}
                    </p>
                )}
            </header>

            {Array.isArray(metrics) && metrics.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {metrics.map((m) => (
                        <div
                            key={m.label}
                            className="px-3 py-2 rounded-xl bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3]/70 dark:border-[#404944] flex flex-col"
                        >
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#404944] dark:text-[#C0C9C3]">
                                {m.label}
                            </span>
                            <span className={`font-mono text-sm font-bold tabular-nums mt-0.5 ${m.valueClassName || 'text-[#003224] dark:text-[#99D3BA]'}`}>
                                {m.value}
                            </span>
                        </div>
                    ))}
                </div>
            )}

            <div className="pt-3 border-t border-[#C0C9C3] dark:border-[#404944] flex flex-col gap-3">
                {extraControls}
                <ProgressIndicator
                    label={progressLabel}
                    current={challengeNumber}
                    total={totalChallenges}
                    percent={progressPercent}
                    scoreText={scoreLabel || `SCORE: ${score} pts`}
                />
            </div>

            {hint && (
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                        <button
                            type="button"
                            aria-expanded={showHint}
                            onClick={() => setShowHint(prev => !prev)}
                            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#F2F4F1] dark:bg-[#1D201F] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#EDEEEB] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors cursor-pointer"
                        >
                            <Lightbulb size={15} className="text-[#003224] dark:text-[#99D3BA]" aria-hidden="true" />
                            <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                        </button>
                        <span className="text-xs text-[#404944] dark:text-[#C0C9C3]">No point penalty</span>
                    </div>

                    <AnimatePresence initial={false}>
                        {showHint && (
                            <motion.div
                                initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                                transition={{ duration: 0.18 }}
                                className="overflow-hidden"
                            >
                                <div className="p-3.5 rounded-lg bg-[#D0E8DC] dark:bg-[#364B42] text-[#152B22] dark:text-[#D0E8DC] text-xs leading-relaxed">
                                    {hint}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </article>
    );
};

export default ChallengeInfoPanel;
