import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * Responsive two-column gaming layout:
 * - Desktop: 40% left column (ChallengeInfoPanel + PracticeGuide + RelatedTracks) & 60% right column (GameWorkspace)
 * - Tablet/Mobile: Clean vertical stack with full-width workspace.
 */
export const GameLayout = ({
    motionKey,
    infoPanel,
    sidebarExtras = null,
    children,
    ariaLabel = 'Game workspace'
}) => {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            key={motionKey}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start w-full"
        >
            <section className="lg:col-span-5 flex flex-col gap-4" aria-label="Challenge brief and guide">
                {infoPanel}
                <div className="hidden lg:flex flex-col gap-4">
                    {sidebarExtras}
                </div>
            </section>

            <section className="lg:col-span-7 flex flex-col gap-4 w-full min-w-0" aria-label={ariaLabel}>
                {children}
                {sidebarExtras && (
                    <div className="flex lg:hidden flex-col gap-4">
                        {sidebarExtras}
                    </div>
                )}
            </section>
        </motion.div>
    );
};

export default GameLayout;
