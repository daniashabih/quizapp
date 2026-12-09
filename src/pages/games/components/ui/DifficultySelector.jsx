import React from 'react';

const DEFAULT_DIFFICULTIES = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

/**
 * Difficulty pill selector with clear active/inactive visual state.
 */
export const DifficultySelector = ({
    value = 'All Levels',
    options = DEFAULT_DIFFICULTIES,
    onChange
}) => {
    return (
        <div
            className="flex max-w-full flex-wrap items-center gap-1.5 sm:gap-2"
            role="group"
            aria-label="Difficulty filter"
        >
            <span className="text-xs font-semibold text-[#404944] dark:text-[#C0C9C3] mr-1">
                Difficulty
            </span>
            {options.map(diff => {
                const isActive = value === diff;
                return (
                    <button
                        key={diff}
                        type="button"
                        onClick={() => onChange?.(diff)}
                        aria-pressed={isActive}
                        className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                            isActive
                                ? 'bg-[#003224] text-white dark:bg-[#99D3BA] dark:text-[#003829] shadow-xs'
                                : 'bg-white dark:bg-[#191C1B] text-[#404944] dark:text-[#C0C9C3] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29]'
                        }`}
                    >
                        {diff}
                    </button>
                );
            })}
        </div>
    );
};

export default DifficultySelector;
