import React from 'react';
import TechnologySelector from './TechnologySelector';
import DifficultySelector from './DifficultySelector';

/**
 * Edge-to-edge filter and navigation toolbar beneath GameHeader.
 */
export const GameToolbar = ({
    selectedTechnology,
    supportedTechnologies = [],
    onTechnologyChange,
    selectedDifficulty,
    onDifficultyChange
}) => {
    return (
        <nav
            aria-label="Challenge filters"
            className="bg-white dark:bg-[#191C1B] border-b border-[#C0C9C3] dark:border-[#404944]"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
                <TechnologySelector
                    value={selectedTechnology}
                    technologies={supportedTechnologies}
                    onChange={onTechnologyChange}
                />
                <DifficultySelector
                    value={selectedDifficulty}
                    onChange={onDifficultyChange}
                />
            </div>
        </nav>
    );
};

export default GameToolbar;
