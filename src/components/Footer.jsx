import { Link } from 'react-router-dom';
import { Github, Linkedin, Youtube } from 'lucide-react';
import BrandLogo from './BrandLogo';

const columns = [
    {
        title: 'Learn',
        links: [
            { label: 'All Technologies', to: '/technologies' },
            { label: 'Quizzes', to: '/technologies' },
            { label: 'Coding Games', to: '/games' },
            { label: 'Leaderboard', to: '/leaderboard' },
            { label: 'Certificates', to: '/certificate/view' },
        ],
    },
    {
        title: 'Games',
        links: [
            { label: 'Code Puzzle', to: '/games/code-puzzle' },
            { label: 'Find the Bug', to: '/games/find-the-bug' },
            { label: 'Output Predictor', to: '/games/output-predictor' },
            { label: 'SQL Challenge', to: '/games/sql-challenge' },
            { label: 'Memory Match', to: '/games/memory-match' },
        ],
    },
    {
        title: 'Hangbug',
        links: [
            { label: 'About Us', to: '/about' },
            { label: 'Blog & Tutorials', to: '/blog' },
            { label: 'Contact Us', to: '/contact' },
            { label: 'Sign In', to: '/login' },
            { label: 'Create Free Account', to: '/register' },
        ],
    },
];

export default function Footer() {
    return (
        <footer className="bg-[var(--card-bg)] pt-10 pb-8 px-6 sm:px-10 lg:px-16 shrink-0 transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row lg:justify-between gap-10 lg:gap-16 pb-10">
                    {/* Brand & Social */}
                    <div className="space-y-5">
                        <Link to="/" className="inline-block">
                            <BrandLogo variant="compact" size="lg" />
                        </Link>
                        <div className="flex items-center gap-4 text-[var(--foreground)]">
                            <a
                                href="https://github.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="GitHub"
                                className="hover:text-[var(--accent)] transition-colors"
                            >
                                <Github size={22} />
                            </a>
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LinkedIn"
                                className="hover:text-[var(--accent)] transition-colors"
                            >
                                <Linkedin size={22} />
                            </a>
                            <a
                                href="https://x.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="X"
                                className="hover:text-[var(--accent)] transition-colors"
                            >
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>
                            <a
                                href="https://youtube.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="YouTube"
                                className="hover:text-[var(--accent)] transition-colors"
                            >
                                <Youtube size={24} />
                            </a>
                        </div>
                    </div>

                    {/* Link Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 md:gap-16">
                        {columns.map((column) => (
                            <div key={column.title} className="space-y-3">
                                <p className="text-base font-semibold text-[var(--foreground)]">{column.title}</p>
                                <ul className="space-y-3 text-sm text-[var(--foreground-muted)]">
                                    {column.links.map((link) => (
                                        <li key={link.label}>
                                            <Link to={link.to} className="hover:text-[var(--foreground)] hover:underline transition-colors">
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-6 border-t border-[var(--card-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--foreground)]">
                    <p>Hangbug. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        <Link to="/privacy-policy" className="underline hover:text-[var(--accent)] transition-colors">Privacy Policy</Link>
                        <Link to="/terms" className="underline hover:text-[var(--accent)] transition-colors">Terms and Conditions</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
