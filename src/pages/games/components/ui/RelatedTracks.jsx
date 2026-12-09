import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, BookOpen } from 'lucide-react';
import TechIcon from '../TechIcon';
import LeaderboardLink from './LeaderboardLink';

/**
 * Related technology quizzes, tutorials, and Global Leaderboard links.
 */
export const RelatedTracks = ({ selectedTechnology = 'all', guide }) => {
    return (
        <aside aria-label="Related Practice & Guides" className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-[#404944] dark:text-[#C0C9C3] mr-1">
                Related Tracks
            </span>

            {guide && (
                <Link
                    to={guide.to}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors"
                >
                    {selectedTechnology && selectedTechnology !== 'all' ? (
                        <TechIcon slug={selectedTechnology} className="w-3.5 h-3.5" />
                    ) : (
                        <Layers size={14} className="text-[#003224] dark:text-[#99D3BA]" aria-hidden="true" />
                    )}
                    <span>{guide.label}</span>
                </Link>
            )}

            {guide?.blogTo && guide.blogTo !== '/blog' && (
                <Link
                    to={guide.blogTo}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors"
                >
                    <BookOpen size={14} className="text-[#003224] dark:text-[#99D3BA]" aria-hidden="true" />
                    <span>Read: {guide.blogLabel}</span>
                </Link>
            )}

            <Link
                to="/blog"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors"
            >
                <BookOpen size={14} className="text-[#003224] dark:text-[#99D3BA]" aria-hidden="true" />
                <span>Developer Tutorials</span>
            </Link>

            <LeaderboardLink />
        </aside>
    );
};

export default RelatedTracks;
