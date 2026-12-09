import React from 'react';
import { RotateCcw, Check, ArrowRight, Loader2 } from 'lucide-react';

/**
 * Consistent workspace footer action bar with status text, Reset, and primary Check/Next button.
 */
export const GameActionButtons = ({
    helperText,
    onReset,
    resetLabel = 'Reset',
    resetDisabled = false,
    showReset = true,
    onPrimary,
    primaryLabel = 'Check Answer',
    primaryDisabled = false,
    primaryLoading = false,
    primaryIcon = null,
    isNextState = false,
    extraAction = null
}) => {
    const PrimaryIcon = primaryIcon || (isNextState ? ArrowRight : Check);

    return (
        <footer className="px-5 py-4 bg-white dark:bg-[#191C1B] border-t border-[#C0C9C3] dark:border-[#404944] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-medium text-[#404944] dark:text-[#C0C9C3] min-w-0">
                {helperText}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                {extraAction}

                {showReset && onReset && (
                    <button
                        type="button"
                        onClick={onReset}
                        disabled={resetDisabled}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed min-h-[40px]"
                    >
                        <RotateCcw size={13} aria-hidden="true" />
                        <span>{resetLabel}</span>
                    </button>
                )}

                {onPrimary && (
                    <button
                        type="button"
                        onClick={onPrimary}
                        disabled={primaryDisabled || primaryLoading}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#003224] hover:bg-[#0C4A38] text-white dark:bg-[#99D3BA] dark:hover:bg-[#7EB7A0] dark:text-[#003829] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed min-h-[40px]"
                    >
                        {primaryLoading ? (
                            <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                        ) : (
                            !isNextState && <PrimaryIcon size={15} aria-hidden="true" />
                        )}
                        <span>{primaryLabel}</span>
                        {!primaryLoading && isNextState && <ArrowRight size={15} aria-hidden="true" />}
                    </button>
                )}
            </div>
        </footer>
    );
};

export default GameActionButtons;
