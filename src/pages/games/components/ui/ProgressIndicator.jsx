import React from 'react';

/**
 * Challenge progress label, live score display, and animated progress bar.
 */
export const ProgressIndicator = ({
    label = 'Challenge',
    current = 1,
    total = 1,
    percent,
    scoreText,
    rightText
}) => {
    const computedPercent =
        typeof percent === 'number'
            ? Math.max(0, Math.min(100, percent))
            : total > 0
            ? Math.max(0, Math.min(100, Math.round((current / total) * 100)))
            : 100;

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#404944] dark:text-[#C0C9C3]">
                    {label}{' '}
                    {total > 0 && (
                        <span className="font-mono tabular-nums">
                            {current} / {total}
                        </span>
                    )}
                </span>
                <span className="font-mono font-bold text-[#003224] dark:text-[#99D3BA] tabular-nums">
                    {rightText || scoreText || `${computedPercent}%`}
                </span>
            </div>
            <div
                role="progressbar"
                aria-label={`${label} progress`}
                aria-valuenow={computedPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="w-full h-1.5 rounded-full bg-[#E7E9E5] dark:bg-[#282B29] overflow-hidden"
            >
                <div
                    className="h-full rounded-full bg-[#003224] dark:bg-[#99D3BA] transition-all duration-300"
                    style={{ width: `${computedPercent}%` }}
                />
            </div>
        </div>
    );
};

export default ProgressIndicator;
