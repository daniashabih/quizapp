import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Building2, ChevronDown, Code2, Sparkles } from 'lucide-react';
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
    { slug: 'programming-fundamentals', label: 'Fundamentals & OOP' }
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
    'agile-devops'
];

let publishedTutorialsPromise;

function getPublishedTutorials() {
    if (!publishedTutorialsPromise) {
        publishedTutorialsPromise = blogService.getPublishedArticles({ page: 1, limit: 4 })
            .then(response => {
                if (!response?.success || !Array.isArray(response.articles)) {
                    throw new Error('The published tutorial response was invalid.');
                }
                return response.articles
                    .filter(article => article?.slug && article?.title)
                    .slice(0, 4);
            })
            .catch(error => {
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
                    ? 'font-medium text-[#193D35] hover:text-[#42665B] dark:text-emerald-300 dark:hover:text-emerald-200'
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
                onClick={event => {
                    event.preventDefault();
                    if (!expandedLayout) setIsOpen(open => !open);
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
            <div className="mt-1.5">{children}</div>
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
            .then(response => {
                if (!isMounted) return;
                const list = Array.isArray(response.data)
                    ? response.data
                    : Array.isArray(response.data?.categories)
                        ? response.data.categories
                        : [];
                setCategories(list);
            })
            .catch(error => {
                console.error('[Footer Category Fetch Error]:', error);
            });

        getPublishedTutorials()
            .then(articles => {
                if (isMounted) setPublishedTutorials(articles);
            })
            .catch(error => {
                console.error('[Footer Tutorial Fetch Error]:', error);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const availableTechnologyLinks = TECHNOLOGY_LINKS
        .map(link => {
            const seoConfig = getTechnologySeoBySlug(link.slug);
            return seoConfig && hasPublishedCategory(categories, seoConfig.categoryMatcher || [seoConfig.name])
                ? { ...link, to: seoConfig.path }
                : null;
        })
        .filter(Boolean);

    const featuredTechnologyLinks = FEATURED_TECHNOLOGY_SLUGS
        .map(slug => availableTechnologyLinks.find(link => link.slug === slug))
        .filter(Boolean);

    const companyLinks = [
        { to: '/about', label: 'About Hangbug' },
        { to: '/editorial-guidelines', label: 'Editorial Guidelines' },
        { to: '/contact', label: 'Contact Support' },
        { to: '/privacy-policy', label: 'Privacy Policy' },
        { to: '/terms', label: 'Terms of Service' },
        { to: '/delete-account', label: 'Delete Account' }
    ];

    return (
        <footer className="mt-auto w-full shrink-0 border-t border-[#E5E9E6] bg-white text-[#202B26] dark:border-[#2A3832] dark:bg-[#121916]">
            <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
                <div className="grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-2 md:gap-y-5 xl:grid-cols-4 xl:gap-x-8">
                    <section aria-label="About Hangbug" className="min-w-0">
                        <Link
                            to="/"
                            className="inline-flex rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#193D35] focus-visible:ring-offset-2 dark:focus-visible:ring-emerald-300"
                            aria-label="Hangbug Home"
                        >
                            <BrandLogo size="sm" loading="lazy" />
                        </Link>
                        <p className="mt-2 max-w-xs text-[13px] leading-5 text-[#52615A] dark:text-[#B5C2BC]">
                            Programming quizzes, coding practice, and developer games for learners.
                        </p>
                        <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#52615A] dark:text-[#B5C2BC]">
                            <Sparkles size={13} aria-hidden="true" className="shrink-0 text-[#193D35] dark:text-emerald-300" />
                            Learn. Practice. Challenge Yourself.
                        </p>
                        <nav aria-label="Account and certificate links" className="mt-1.5 flex flex-wrap gap-x-3">
                            <FooterLink to="/certificate/view">Verify Certificate</FooterLink>
                            {user
                                ? <FooterLink to="/dashboard">Developer Dashboard</FooterLink>
                                : <FooterLink to="/login">Account Sign In</FooterLink>}
                        </nav>
                    </section>

                    <FooterColumn icon={Code2} title="Explore Technologies">
                        <nav aria-label="Technology links">
                            <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                                <li><FooterLink to="/technologies" emphasized>All Technologies</FooterLink></li>
                                {featuredTechnologyLinks.map(link => (
                                    <li key={link.to}><FooterLink to={link.to}>{link.label}</FooterLink></li>
                                ))}
                            </ul>
                        </nav>
                    </FooterColumn>

                    <FooterColumn icon={BookOpen} title="Learn & Practice">
                        <nav aria-label="Learning and practice links">
                            <ul className="space-y-0.5">
                                <li><FooterLink to="/questions" emphasized>Programming Q&amp;A</FooterLink></li>
                                <li><FooterLink to="/blog" emphasized>All Tutorials</FooterLink></li>
                                {publishedTutorials.length > 0 && (
                                    <li className="pt-1">
                                        <h3 className="text-xs font-semibold text-[#202B26] dark:text-[#F3F6F4]">
                                            Featured Tutorials
                                        </h3>
                                    </li>
                                )}
                                {publishedTutorials.map(article => (
                                    <li key={article.slug}>
                                        <FooterLink to={`/blog/${article.slug}`}>{article.title}</FooterLink>
                                    </li>
                                ))}
                                <li className="pt-1"><FooterLink to="/games">Coding Games</FooterLink></li>
                                <li><FooterLink to="/games/code-puzzle">Developer Challenges</FooterLink></li>
                                <li><FooterLink to="/leaderboard">Global Leaderboard</FooterLink></li>
                            </ul>
                        </nav>
                    </FooterColumn>

                    <FooterColumn icon={Building2} title="Company & Support">
                        <nav aria-label="Company and support links">
                            <ul className="space-y-0.5">
                                {companyLinks.map(link => (
                                    <li key={link.to}><FooterLink to={link.to}>{link.label}</FooterLink></li>
                                ))}
                            </ul>
                        </nav>
                    </FooterColumn>
                </div>

                <div className="mt-4 border-t border-[#E5E9E6] pt-3 dark:border-[#2A3832]">
                    <div className="flex flex-col gap-1.5 text-xs text-[#52615A] dark:text-[#B5C2BC] sm:flex-row sm:items-center sm:justify-between">
                        <p>© {year} Hangbug. All rights reserved.</p>
                        <nav aria-label="Footer legal and support links" className="flex flex-wrap gap-x-4 gap-y-1">
                            <FooterLink to="/privacy-policy">Privacy Policy</FooterLink>
                            <FooterLink to="/terms">Terms of Service</FooterLink>
                            <FooterLink to="/contact">Contact Support</FooterLink>
                        </nav>
                    </div>
                </div>
            </div>
        </footer>
    );
}
