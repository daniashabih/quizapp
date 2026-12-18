import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Building2, ChevronDown, Code2, Compass, Mail } from 'lucide-react';
import axios from 'axios';
import blogService from '../services/blogService';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { getTechnologySeoBySlug } from '../config/seoPagesConfig';
import { OFFICIAL_BRAND_DESCRIPTION } from '../config/brandEntity';
import { hasPublishedCategory } from '../utils/categoryAvailability';

const TECHNOLOGY_LINKS = [
    { slug: 'html', label: 'HTML' },
    { slug: 'css', label: 'CSS' },
    { slug: 'javascript', label: 'JavaScript' },
    { slug: 'typescript', label: 'TypeScript' },
    { slug: 'react', label: 'React.js' },
    { slug: 'nextjs', label: 'Next.js' },
    { slug: 'angular', label: 'Angular' },
    { slug: 'vue', label: 'Vue.js' },
    { slug: 'tailwindcss', label: 'Tailwind CSS' },
    { slug: 'bootstrap', label: 'Bootstrap' },
    { slug: 'python', label: 'Python' },
    { slug: 'django', label: 'Django' },
    { slug: 'php', label: 'PHP' },
    { slug: 'laravel', label: 'Laravel' },
    { slug: 'wordpress', label: 'WordPress' },
    { slug: 'mysql', label: 'MySQL' },
    { slug: 'sql', label: 'SQL' },
    { slug: 'mongodb', label: 'MongoDB' },
    { slug: 'flutter', label: 'Flutter' },
    { slug: 'dart', label: 'Dart' },
    { slug: 'docker', label: 'Docker' },
    { slug: 'git', label: 'Git' },
    { slug: 'github', label: 'GitHub' },
    { slug: 'agile-devops', label: 'Agile & DevOps' },
    { slug: 'sql-server', label: 'SQL Server' },
    { slug: 'azure', label: 'Azure Cloud' },
    { slug: 'seo', label: 'SEO' },
    { slug: 'material-ui', label: 'Material UI' },
    { slug: 'nodejs', label: 'Node.js & Express' },
    { slug: 'excel', label: 'Excel' },
    { slug: 'power-bi', label: 'Power BI' },
    { slug: 'programming-fundamentals', label: 'Fundamentals & OOP' },
];

const FEATURED_TECHNOLOGY_SLUGS = [
    'html',
    'css',
    'javascript',
    'react',
    'python',
    'php',
    'laravel',
    'mysql',
    'mongodb',
    'dart',
    'agile-devops',
];

let publishedTutorialsPromise;

function getPublishedTutorials() {
    if (!publishedTutorialsPromise) {
        publishedTutorialsPromise = blogService.getPublishedArticles({ page: 1, limit: 4 })
            .then((response) => {
                if (!response?.success || !Array.isArray(response.articles)) {
                    throw new Error('The published tutorial response was invalid.');
                }
                return response.articles
                    .filter((article) => article?.slug && article?.title)
                    .slice(0, 4);
            })
            .catch((error) => {
                publishedTutorialsPromise = null;
                throw error;
            });
    }

    return publishedTutorialsPromise;
}

function FooterLink({ to, children, emphasized = false }) {
    return (
        <Link
            to={to}
            className={`inline-flex min-h-7 items-center py-0.5 text-[13px] leading-5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#193D35] focus-visible:ring-offset-2 dark:focus-visible:ring-emerald-300 dark:focus-visible:ring-offset-[#121916] ${
                emphasized
                    ? 'font-semibold text-[#193D35] hover:text-[#42665B] dark:text-emerald-300 dark:hover:text-emerald-200'
                    : 'text-[#52615A] hover:text-[#193D35] dark:text-[#B5C2BC] dark:hover:text-emerald-300'
            }`}
        >
            {children}
        </Link>
    );
}

function FooterColumn({ icon: Icon, title, children }) {
    const [expandedLayout, setExpandedLayout] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const media = window.matchMedia('(min-width: 768px)');
        const updateLayout = () => {
            setExpandedLayout(media.matches);
            setIsOpen(media.matches);
        };
        updateLayout();
        media.addEventListener('change', updateLayout);
        return () => media.removeEventListener('change', updateLayout);
    }, []);

    const expanded = expandedLayout || isOpen;
    return (
        <details open={expanded} className="group min-w-0">
            <summary
                aria-label={`Toggle ${title} links`}
                aria-expanded={expanded}
                onClick={(event) => {
                    event.preventDefault();
                    if (!expandedLayout) setIsOpen((open) => !open);
                }}
                className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-2 text-[#202B26] marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#193D35] dark:text-[#F3F6F4] dark:focus-visible:ring-emerald-300 md:cursor-default [&::-webkit-details-marker]:hidden"
            >
                <span className="flex items-center gap-2 text-sm font-semibold">
                    <Icon size={15} aria-hidden="true" className="shrink-0 text-[#193D35] dark:text-emerald-300" />
                    {title}
                </span>
                <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className={`shrink-0 text-[#52615A] transition-transform dark:text-[#B5C2BC] md:hidden ${expanded ? 'rotate-180' : ''}`}
                />
            </summary>
            <div className="mt-2">{children}</div>
        </details>
    );
}

export default function Footer() {
    const year = new Date().getFullYear();
    const { user } = useAuth();
    const [categories, setCategories] = useState([]);
    const [publishedTutorials, setPublishedTutorials] = useState([]);

    useEffect(() => {
        let isMounted = true;
        axios.get('/categories')
            .then((response) => {
                if (!isMounted) return;
                const list = Array.isArray(response.data)
                    ? response.data
                    : Array.isArray(response.data?.categories)
                        ? response.data.categories
                        : [];
                setCategories(list);
            })
            .catch((error) => {
                console.error('[Footer Category Fetch Error]:', error);
            });

        getPublishedTutorials()
            .then((articles) => {
                if (isMounted) setPublishedTutorials(articles);
            })
            .catch((error) => {
                console.error('[Footer Tutorial Fetch Error]:', error);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const availableTechnologyLinks = TECHNOLOGY_LINKS
        .map((link) => {
            const seoConfig = getTechnologySeoBySlug(link.slug);
            return seoConfig && hasPublishedCategory(categories, seoConfig.categoryMatcher || [seoConfig.name])
                ? { ...link, to: seoConfig.path }
                : null;
        })
        .filter(Boolean);

    const featuredTechnologyLinks = FEATURED_TECHNOLOGY_SLUGS
        .map((slug) => availableTechnologyLinks.find((link) => link.slug === slug))
        .filter(Boolean);

    const companyLinks = [
        { to: '/about', label: 'About Hangbug' },
        { to: '/editorial-guidelines', label: 'Editorial Guidelines' },
        { to: '/contact', label: 'Contact' },
        { to: '/privacy-policy', label: 'Privacy Policy' },
        { to: '/terms', label: 'Terms & Conditions' },
        { to: '/delete-account', label: 'Delete Account' },
    ];

    const shareUrl = encodeURIComponent('https://www.hangbug.com/');
    const shareText = encodeURIComponent('Hangbug — Programming Education and Coding Practice Platform');

    return (
        <footer
            className="mt-auto w-full shrink-0 border-t border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--foreground)]"
            data-brand-description={OFFICIAL_BRAND_DESCRIPTION}
        >
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2 xl:grid-cols-4">
                    {/* Column 1: Hangbug Branding & Social Share / Contact */}
                    <section aria-label="About Hangbug" className="min-w-0 space-y-3">
                        <Link
                            to="/"
                            className="inline-flex rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#193D35] focus-visible:ring-offset-2 dark:focus-visible:ring-emerald-300"
                            aria-label="Hangbug Home"
                        >
                            <BrandLogo size="sm" loading="lazy" />
                        </Link>
                        <p className="max-w-xs text-[13px] leading-relaxed text-[var(--foreground-muted)]">
                            Programming Education and Coding Practice Platform. Learn. Practice. Challenge Yourself.
                        </p>

                        {/* Social & Contact Icon Links */}
                        <div className="flex items-center gap-2 pt-1">
                            <a
                                href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Share Hangbug on LinkedIn"
                                title="Share on LinkedIn"
                                className="w-9 h-9 rounded-lg border border-[var(--card-border)] bg-[var(--page-bg)] hover:border-[#193D35] dark:hover:border-emerald-400 flex items-center justify-center text-[var(--foreground-secondary)] hover:text-[#193D35] dark:hover:text-emerald-300 transition-colors"
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                                </svg>
                            </a>
                            <a
                                href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Share Hangbug on X"
                                title="Share on X"
                                className="w-9 h-9 rounded-lg border border-[var(--card-border)] bg-[var(--page-bg)] hover:border-[#193D35] dark:hover:border-emerald-400 flex items-center justify-center text-[var(--foreground-secondary)] hover:text-[#193D35] dark:hover:text-emerald-300 transition-colors"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>
                            <a
                                href="mailto:support@hangbug.com"
                                aria-label="Email Hangbug Support"
                                title="support@hangbug.com"
                                className="w-9 h-9 rounded-lg border border-[var(--card-border)] bg-[var(--page-bg)] hover:border-[#193D35] dark:hover:border-emerald-400 flex items-center justify-center text-[var(--foreground-secondary)] hover:text-[#193D35] dark:hover:text-emerald-300 transition-colors"
                            >
                                <Mail size={15} aria-hidden="true" />
                            </a>
                        </div>
                    </section>

                    {/* Column 2: Platform Navigation */}
                    <FooterColumn icon={Compass} title="Platform Navigation">
                        <nav aria-label="Platform navigation links">
                            <ul className="space-y-1">
                                <li><FooterLink to="/technologies" emphasized>Technologies</FooterLink></li>
                                <li><FooterLink to="/technologies#quiz-tracks">Practice Quizzes</FooterLink></li>
                                <li><FooterLink to="/games">Coding Games</FooterLink></li>
                                <li><FooterLink to="/leaderboard">Leaderboard</FooterLink></li>
                                <li><FooterLink to="/certificate/view">Verify Certificate</FooterLink></li>
                                <li><FooterLink to="/blog">Blog &amp; Tutorials</FooterLink></li>
                                <li><FooterLink to="/questions">Programming Q&amp;A</FooterLink></li>
                                <li>
                                    {user
                                        ? <FooterLink to="/dashboard">Developer Dashboard</FooterLink>
                                        : <FooterLink to="/login">Sign In</FooterLink>}
                                </li>
                            </ul>
                        </nav>
                    </FooterColumn>

                    {/* Column 3: Technologies, Tutorials & Games */}
                    <FooterColumn icon={Code2} title="Technologies &amp; Games">
                        <nav aria-label="Technologies, tutorials, and games links" className="space-y-2.5">
                            <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                                {featuredTechnologyLinks.map((link) => (
                                    <li key={link.to}><FooterLink to={link.to}>{link.label}</FooterLink></li>
                                ))}
                            </ul>

                            {publishedTutorials.length > 0 && (
                                <div className="pt-1 border-t border-[var(--card-border)]/70">
                                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--foreground-muted)] mb-1 flex items-center gap-1.5">
                                        <BookOpen size={12} aria-hidden="true" /> Featured Guides
                                    </h3>
                                    <ul className="space-y-0.5">
                                        {publishedTutorials.map((article) => (
                                            <li key={article.slug}>
                                                <FooterLink to={`/blog/${article.slug}`}>{article.title}</FooterLink>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="pt-1 border-t border-[var(--card-border)]/70">
                                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--foreground-muted)] mb-1">
                                    Interactive Games
                                </h3>
                                <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                                    <li><FooterLink to="/games/code-puzzle">Code Puzzle</FooterLink></li>
                                    <li><FooterLink to="/games/find-the-bug">Find the Bug</FooterLink></li>
                                    <li><FooterLink to="/games/output-predictor">Output Predictor</FooterLink></li>
                                    <li><FooterLink to="/games/code-scramble">Code Scramble</FooterLink></li>
                                    <li><FooterLink to="/games/missing-code">Missing Code</FooterLink></li>
                                    <li><FooterLink to="/games/logic-builder">Logic Builder</FooterLink></li>
                                    <li><FooterLink to="/games/sql-challenge">SQL Challenge</FooterLink></li>
                                    <li><FooterLink to="/games/memory-match">Memory Match</FooterLink></li>
                                    <li><FooterLink to="/games/speed-typing">Speed Typing</FooterLink></li>
                                    <li><FooterLink to="/games/code-typing">Code Typing</FooterLink></li>
                                    <li><FooterLink to="/games/sixty-second-challenge">60-Second Sprint</FooterLink></li>
                                    <li><FooterLink to="/games/error-free-typing">Error-Free Typing</FooterLink></li>
                                    <li><FooterLink to="/games/syntax-typing">Syntax Typing</FooterLink></li>
                                    <li><FooterLink to="/games/word-rain">Word Rain</FooterLink></li>
                                </ul>
                            </div>
                        </nav>
                    </FooterColumn>

                    {/* Column 4: Important Pages & Legal */}
                    <FooterColumn icon={Building2} title="Company &amp; Legal">
                        <nav aria-label="Company and support links">
                            <ul className="space-y-1">
                                {companyLinks.map((link) => (
                                    <li key={link.to}><FooterLink to={link.to}>{link.label}</FooterLink></li>
                                ))}
                            </ul>
                        </nav>
                    </FooterColumn>
                </div>

                <div className="mt-8 border-t border-[var(--card-border)] pt-5">
                    <div className="flex flex-col gap-2 text-xs text-[var(--foreground-muted)] sm:flex-row sm:items-center sm:justify-between">
                        <p>© {year} Hangbug. All rights reserved.</p>
                        <nav aria-label="Footer legal and support links" className="flex flex-wrap gap-x-5 gap-y-1">
                            <FooterLink to="/privacy-policy">Privacy Policy</FooterLink>
                            <FooterLink to="/terms">Terms &amp; Conditions</FooterLink>
                            <FooterLink to="/contact">Contact</FooterLink>
                        </nav>
                    </div>
                </div>
            </div>
        </footer>
    );
}
