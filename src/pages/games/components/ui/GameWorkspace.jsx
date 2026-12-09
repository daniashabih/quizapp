import React from 'react';
import { Terminal } from 'lucide-react';

/**
 * Right-column interactive workspace card featuring the dark emerald IDE title bar (#15221D),
 * dark arena body (#0C1512) or custom surface body, optional bottom controls, and footer actions.
 */
export const GameWorkspace = ({
    fileName = 'snippet.code',
    techLabel = 'CODE',
    modeLabel = '',
    headerIcon = null,
    headerExtra = null,
    showWindowBar = true,
    darkBody = true,
    bodyClassName = '',
    onBodyClick,
    controlsSlot = null,
    footerSlot = null,
    children
}) => {
    const HeaderIcon = headerIcon || Terminal;

    return (
        <div
            onClick={onBodyClick}
            className="rounded-2xl bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] shadow-md overflow-hidden flex flex-col w-full"
        >
            <div className={`${darkBody ? 'bg-[#0C1512] text-[#E1E3E0]' : 'bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0]'} flex flex-col`}>
                {showWindowBar && (
                    <div className="px-4 py-3 bg-[#15221D] border-b border-[#15503E] flex flex-wrap items-center justify-between gap-2 select-none">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex items-center gap-1.5" aria-hidden="true">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#FFDAD6]" />
                                <span className="w-2.5 h-2.5 rounded-full bg-[#F4C983]" />
                                <span className="w-2.5 h-2.5 rounded-full bg-[#99D3BA]" />
                            </div>
                            <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0C1512] min-w-0">
                                <HeaderIcon size={13} className="text-[#99D3BA] shrink-0" aria-hidden="true" />
                                <span className="font-mono text-xs text-[#E1E3E0] truncate">{fileName}</span>
                                {techLabel && (
                                    <span className="font-mono text-xs text-[#7EB7A0] uppercase shrink-0">{techLabel}</span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 ml-auto">
                            {headerExtra}
                            {modeLabel && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#15503E] text-[#99D3BA] text-xs font-semibold">
                                    <span>{modeLabel}</span>
                                </span>
                            )}
                        </div>
                    </div>
                )}

                <div className={bodyClassName}>{children}</div>
            </div>

            {controlsSlot}
            {footerSlot}
        </div>
    );
};

export default GameWorkspace;
