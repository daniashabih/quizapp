import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';

/**
 * Pill link to the Global Leaderboard matching Hangbug's unified gaming sidebar.
 */
export const LeaderboardLink = ({ className = '', label = 'Global Leaderboard' }) => {
    return (
        <Link
            to="/leaderboard"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#191C1B] text-[#191C1B] dark:text-[#E1E3E0] border border-[#C0C9C3] dark:border-[#404944] hover:bg-[#F2F4F1] dark:hover:bg-[#282B29] text-xs font-semibold transition-colors ${className}`}
        >
            <Trophy size={14} className="text-[#003224] dark:text-[#99D3BA]" aria-hidden="true" />
            <span>{label}</span>
        </Link>
    );
};

export default LeaderboardLink;
