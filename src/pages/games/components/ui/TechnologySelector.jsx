import React from 'react';
import { Layers } from 'lucide-react';
import TechIcon from '../TechIcon';

/**
 * Technology filter dropdown with active tech pill indicator.
 */
export const TechnologySelector = ({
    value = 'all',
    technologies = [],
    onChange,
    id = 'workspace-tech-select'
}) => {
    const activeTech = technologies.find(t => t.slug === value);

    return (
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-1.5 text-[#404944] dark:text-[#C0C9C3]">
                <Layers size={16} aria-hidden="true" />
                <label htmlFor={id} className="text-xs font-semibold">
                    Technology
                </label>
            </div>
            <select
                id={id}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#F2F4F1] dark:bg-[#1D201F] border border-[#C0C9C3] dark:border-[#404944] text-xs font-semibold text-[#191C1B] dark:text-[#E1E3E0] focus:outline-none focus:ring-2 focus:ring-[#003224] dark:focus:ring-[#99D3BA] cursor-pointer"
            >
                <option value="all">All Technologies</option>
                {technologies.map(t => (
                    <option key={t.slug} value={t.slug}>
                        {t.name}
                    </option>
                ))}
            </select>
            {value && value !== 'all' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D0E8DC] dark:bg-[#364B42] text-[#152B22] dark:text-[#D0E8DC] font-mono text-xs font-semibold">
                    <TechIcon slug={value} className="w-3.5 h-3.5" />
                    <span>{activeTech?.name || value}</span>
                </span>
            )}
        </div>
    );
};

export default TechnologySelector;
