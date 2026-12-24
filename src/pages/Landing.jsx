import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, useReducedMotion } from 'motion/react';
import {
    ArrowRight,
    Award,
    BookOpen,
    BookmarkCheck,
    Briefcase,
    CheckCircle2,
    Clock,
    Code2,
    Gamepad2,
    GraduationCap,
    Linkedin,
    Medal,
    Play,
    QrCode,
    ShieldCheck,
    Sparkles,
    Trophy,
    Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BrandLogo from '../components/BrandLogo';
import TechLogo from '../components/TechLogo';
import FaqSection from '../components/FaqSection';
import MonetagAdSpace from '../components/MonetagAdSpace';
import GameArtwork from './games/components/GameArtwork';
import usePageSeo from '../hooks/usePageSeo';
import { useAuth } from '../context/AuthContext';
import attemptService from '../services/attemptService';
import gameService, { FALLBACK_GAMES } from '../services/gameService';
import dashboardService from '../services/dashboardService';
import blogService from '../services/blogService';
import { INITIAL_BLOG_ARTICLES } from '../services/blogArticles';
import { getTechnologySeoBySlug, SEO_PAGES_CONFIG } from '../config/seoPagesConfig';
import { OFFICIAL_BRAND_DESCRIPTION, OFFICIAL_META_DESCRIPTION } from '../config/brandEntity';
import { hasPublishedCategory } from '../utils/categoryAvailability';
import { AEO_QUESTIONS, PAGE_FAQS } from '../services/aeoContent';
import heroWorkspaceImg from '../assets/hero-workspace.jpg';

const CORE_TECHNOLOGIES = [
    { name: 'HTML', slug: 'html', category: 'Frontend Markup' },
    { name: 'CSS', slug: 'css', category: 'Stylesheets & Layouts' },
    { name: 'JavaScript', slug: 'javascript', category: 'Web Scripting & ES6+' },
    { name: 'TypeScript', slug: 'typescript', category: 'Typed JavaScript' },
    { name: 'React', slug: 'react', category: 'Component UI Library' },
    { name: 'Next.js', slug: 'nextjs', category: 'Full-Stack React' },
    { name: 'Angular', slug: 'angular', category: 'Enterprise Frontend' },
    { name: 'Vue', slug: 'vue', category: 'Progressive UI Framework' },
    { name: 'Tailwind CSS', slug: 'tailwindcss', category: 'Utility-First CSS' },
    { name: 'Bootstrap', slug: 'bootstrap', category: 'Responsive CSS Framework' },
    { name: 'jQuery', slug: null, category: 'DOM & Event Library' },
    { name: 'PHP', slug: 'php', category: 'Server-Side Scripting' },
    { name: 'Laravel', slug: 'laravel', category: 'PHP MVC Framework' },
    { name: 'WordPress', slug: 'wordpress', category: 'CMS & PHP Platform' },
    { name: 'Python', slug: 'python', category: 'General Programming' },
    { name: 'Django', slug: 'django', category: 'Python Web Framework' },
    { name: 'MySQL', slug: 'mysql', category: 'Relational Database' },
    { name: 'SQL', slug: 'sql', category: 'Relational Querying' },
    { name: 'MongoDB', slug: 'mongodb', category: 'NoSQL Document DB' },
    { name: 'Flutter', slug: 'flutter', category: 'Cross-Platform UI' },
    { name: 'Dart', slug: 'dart', category: 'Client-Optimized Language' },
    { name: 'Docker', slug: 'docker', category: 'Containers & DevOps' },
    { name: 'Git', slug: 'git', category: 'Version Control' },
    { name: 'GitHub', slug: 'github', category: 'Collaboration & CI/CD' },
    { name: 'C#', slug: null, category: '.NET & OOP Programming' },
    { name: 'SQL Server', slug: 'sql-server', category: 'Enterprise RDBMS & T-SQL' },
    { name: 'Node.js & Express.js', slug: 'nodejs', category: 'Backend Runtime & REST APIs' },
    { name: 'Agile & DevOps', slug: 'agile-devops', category: 'Scrum, CI/CD & Delivery' },
    { name: 'Azure', slug: 'azure', category: 'Microsoft Cloud Computing' },
    { name: 'SEO', slug: 'seo', category: 'Technical & On-Page Search' },
    { name: 'Material UI', slug: 'material-ui', category: 'React UI Component Library' },
    { name: 'Excel', slug: 'excel', category: 'Formulas & Data Analytics' },
    { name: 'Power BI', slug: 'power-bi', category: 'DAX & Business Intelligence' },
];

const HOW_IT_WORKS_STEPS = [
    {
        step: '01',
        title: 'Choose Your Technology',
        desc: 'Browse frontend, backend, database, mobile, and cloud tracks populated with real practice sessions.',
        icon: Code2,
    },
    {
        step: '02',
        title: 'Practice Through Quizzes & Games',
        desc: 'Answer interactive multiple-choice questions with instant explanations and play hands-on coding games.',
        icon: Gamepad2,
    },
    {
        step: '03',
        title: 'Improve Your Skills & Earn Certificates',
        desc: 'Track your accuracy on the global leaderboard and unlock verifiable score-based certificates at 80%+.',
        icon: Award,
    },
];

function formatShortDate(dateValue) {
    if (!dateValue) return 'Recent';
    try {
        return new Date(dateValue).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    } catch {
        return 'Recent';
    }
}

function renderLearnerAvatar(entry) {
    const avatarStr = String(entry?.avatar || '').trim();
    if (avatarStr.startsWith('http://') || avatarStr.startsWith('https://') || avatarStr.startsWith('data:image')) {
        return (
            <img
                src={avatarStr}
                alt={entry.name ? `${entry.name}'s profile avatar` : 'Developer profile avatar'}
                width={40}
                height={40}
                loading="lazy"
                className="w-full h-full object-cover rounded-full"
            />
        );
    }
    const initials = avatarStr.length > 0 && avatarStr.length <= 3
        ? avatarStr.toUpperCase()
        : String(entry?.name || 'U')
            .split(' ')
            .filter(Boolean)
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

    return <span>{initials || 'U'}</span>;
}

export default function Landing() {
    usePageSeo({
        title: SEO_PAGES_CONFIG.home.title,
        description: OFFICIAL_META_DESCRIPTION,
        canonicalPath: '/',
        schemaType: 'WebPage',
        includeApplicationSchema: true,
        breadcrumbs: [{ name: 'Home', path: '/' }],
    });

    const { user } = useAuth();
    const navigate = useNavigate();
    const prefersReducedMotion = useReducedMotion();

    const [technologies, setTechnologies] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [savedAttempts, setSavedAttempts] = useState([]);
    const [games, setGames] = useState(FALLBACK_GAMES);
    const [topLearners, setTopLearners] = useState([]);
    const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);
    const [blogArticles, setBlogArticles] = useState([]);
    const [loadingBlog, setLoadingBlog] = useState(true);

    useEffect(() => {
        let isMounted = true;

        axios.get('/categories')
            .then((res) => {
                if (!isMounted) return;
                const list = Array.isArray(res.data)
                    ? res.data
                    : Array.isArray(res.data?.categories)
                        ? res.data.categories
                        : [];
                setTechnologies(list);
            })
            .catch(() => {
                if (isMounted) setTechnologies([]);
            })
            .finally(() => {
                if (isMounted) setLoadingCategories(false);
            });

        gameService.getGames()
            .then((res) => {
                if (!isMounted) return;
                if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
                    setGames(res.data);
                }
            })
            .catch(() => {
                // Keep FALLBACK_GAMES resilience catalog
            });

        dashboardService.getLeaderboard({ timeframe: 'all-time', category: 'All' })
            .then((data) => {
                if (!isMounted) return;
                const rows = Array.isArray(data?.leaderboard) ? data.leaderboard : [];
                const active = rows
                    .filter((u) => Number(u?.quizzes || 0) > 0)
                    .slice(0, 5)
                    .map((u, idx) => ({
                        ...u,
                        rank: idx + 1,
                        quizzes: Number(u.quizzes || 0),
                        score: Math.round(Number(u.score || 0)),
                        xp: Number(u.xp || 0),
                    }));
                setTopLearners(active);
            })
            .catch(() => {
                if (isMounted) setTopLearners([]);
            })
            .finally(() => {
                if (isMounted) setLoadingLeaderboard(false);
            });

        blogService.getPublishedArticles({ page: 1, limit: 6 })
            .then((res) => {
                if (!isMounted) return;
                if (res?.success && Array.isArray(res.articles) && res.articles.length > 0) {
                    setBlogArticles(res.articles.filter((a) => a?.slug && a?.title).slice(0, 6));
                } else {
                    setBlogArticles(INITIAL_BLOG_ARTICLES.filter((a) => a?.isPublished !== false).slice(0, 6));
                }
            })
            .catch(() => {
                if (isMounted) {
                    setBlogArticles(INITIAL_BLOG_ARTICLES.filter((a) => a?.isPublished !== false).slice(0, 6));
                }
            })
            .finally(() => {
                if (isMounted) setLoadingBlog(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        if (!user) {
            setSavedAttempts([]);
            return;
        }
        let isMounted = true;
        attemptService.getInProgressAttempts()
            .then((res) => {
                if (!isMounted) return;
                const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
                setSavedAttempts(list.slice(0, 2));
            })
            .catch(() => {
                if (isMounted) setSavedAttempts([]);
            });
        return () => {
            isMounted = false;
        };
    }, [user]);

    // Filter only categories with active published questions (> 0) and enabled
    const activeTechs = useMemo(
        () => technologies.filter((t) => t && t.isEnabled !== false && Number(t.questionCount || 0) > 0),
        [technologies]
    );

    const availableCoreTechnologies = useMemo(() => {
        if (activeTechs.length === 0) {
            return CORE_TECHNOLOGIES.filter((t) => t.slug).slice(0, 12);
        }
        return CORE_TECHNOLOGIES.filter((tech) => {
            const seoConfig = tech.slug ? getTechnologySeoBySlug(tech.slug) : null;
            const matchNames = seoConfig?.categoryMatcher
                || (tech.name === 'Node.js & Express.js'
                    ? ['Express JS and Node JS']
                    : [tech.name]);
            return hasPublishedCategory(activeTechs, matchNames);
        });
    }, [activeTechs]);

    const featuredGames = useMemo(() => {
        const published = (games || []).filter((g) => g && g.isPublished !== false);
        const prioritized = [
            ...published.filter((g) => g.isFeatured),
            ...published.filter((g) => !g.isFeatured),
        ];
        return prioritized.slice(0, 6);
    }, [games]);

    const sectionReveal = prefersReducedMotion
        ? {}
        : {
            initial: { opacity: 0, y: 18 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: 0.12 },
            transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
        };

    return (
        <div className="min-h-screen w-full bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col overflow-x-clip transition-colors duration-300">
            <Navbar />

            <main id="main-content" className="flex-1 w-full" data-adsense-content="published">
                {/* ═══════════════════════════════════════════════════════════
                     1. HERO SECTION (Two-Column Minimal SaaS Composition)
                   ═══════════════════════════════════════════════════════════ */}
                <section
                    aria-label="Hero"
                    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 lg:pt-36 pb-16 lg:pb-24"
                >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center">
                        {/* Left Column */}
                        <div className="lg:col-span-6 space-y-6">
                            <div>
                                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--foreground-secondary)] shadow-2xs">
                                    PROGRAMMING EDUCATION &amp; CODING PRACTICE
                                </span>
                            </div>

                            <h1 className="font-sans font-extrabold text-[var(--foreground)] tracking-[-0.03em] leading-[1.06] text-[2.35rem] xs:text-[2.75rem] sm:text-5xl lg:text-[3.4rem] xl:text-[3.85rem]">
                                Learn. Practice.
                                <br />
                                Challenge Yourself.
                            </h1>

                            <p className="text-base sm:text-lg text-[var(--foreground-secondary)] leading-relaxed max-w-xl">
                                Hangbug turns what you read into what you can do. Build your programming skills through interactive quizzes, coding games, and practical challenges.
                            </p>

                            {/* Primary & Secondary CTA Buttons */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                                <Link
                                    to="/technologies"
                                    className="inline-flex items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-xl bg-[#193D35] hover:bg-[#122C26] dark:bg-[#25544A] dark:hover:bg-[#2F6B5E] dark:border dark:border-emerald-400/30 text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
                                >
                                    <span>Explore Technologies</span>
                                    <ArrowRight size={16} aria-hidden="true" />
                                </Link>
                                <Link
                                    to="/technologies#quiz-tracks"
                                    className="inline-flex items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[#193D35] dark:hover:border-emerald-400 hover:bg-[var(--page-bg-secondary)] text-sm font-semibold text-[var(--foreground)] transition-all duration-200 cursor-pointer"
                                >
                                    <span>Start Practicing</span>
                                </Link>
                            </div>

                            {/* Returning Learner Saved Quiz Resume */}
                            {savedAttempts.length > 0 && (
                                <div className="p-3.5 rounded-2xl bg-[#F3E5C5]/60 dark:bg-[#193D35]/35 border border-[#D19A45]/40 flex flex-wrap items-center justify-between gap-3 max-w-lg">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <BookmarkCheck size={18} className="text-[#193D35] dark:text-emerald-300 shrink-0" aria-hidden="true" />
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-[var(--foreground)] truncate">
                                                Continue {savedAttempts[0].category || savedAttempts[0].technology} ({savedAttempts[0].session === 0 ? 'All Sessions' : `Session ${savedAttempts[0].session}`})
                                            </p>
                                            <p className="text-[11px] text-[var(--foreground-muted)]">
                                                {savedAttempts[0].answeredCount || 0} of {savedAttempts[0].totalQuestions || 0} questions answered
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => navigate('/quiz/start', {
                                            state: {
                                                attemptId: savedAttempts[0].id,
                                                category: savedAttempts[0].category || savedAttempts[0].technology,
                                                session: savedAttempts[0].session,
                                                resumeDirect: true,
                                            },
                                        })}
                                        className="btn-primary text-xs py-2 px-3.5 rounded-xl min-h-[40px] cursor-pointer shrink-0"
                                    >
                                        <Play size={12} className="fill-current" aria-hidden="true" /> Resume
                                    </button>
                                </div>
                            )}

                            {/* Supporting Highlights Strip Below Buttons */}
                            <div className="pt-5 border-t border-[var(--card-border)] grid grid-cols-1 xs:grid-cols-3 gap-3.5 max-w-xl">
                                <Link
                                    to="/technologies#quiz-tracks"
                                    className="flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[var(--foreground-secondary)] hover:text-[#193D35] dark:hover:text-emerald-300 transition-colors"
                                >
                                    <span className="w-8 h-8 rounded-lg bg-[var(--page-bg-secondary)] border border-[var(--card-border)] flex items-center justify-center shrink-0 text-[#193D35] dark:text-emerald-300">
                                        <BookOpen size={15} aria-hidden="true" />
                                    </span>
                                    <span>Interactive Quizzes</span>
                                </Link>
                                <Link
                                    to="/games"
                                    className="flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[var(--foreground-secondary)] hover:text-[#193D35] dark:hover:text-emerald-300 transition-colors"
                                >
                                    <span className="w-8 h-8 rounded-lg bg-[var(--page-bg-secondary)] border border-[var(--card-border)] flex items-center justify-center shrink-0 text-[#193D35] dark:text-emerald-300">
                                        <Gamepad2 size={15} aria-hidden="true" />
                                    </span>
                                    <span>Coding Games</span>
                                </Link>
                                <Link
                                    to={user ? '/dashboard/certificates' : '/certificate/view'}
                                    className="flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[var(--foreground-secondary)] hover:text-[#193D35] dark:hover:text-emerald-300 transition-colors"
                                >
                                    <span className="w-8 h-8 rounded-lg bg-[var(--page-bg-secondary)] border border-[var(--card-border)] flex items-center justify-center shrink-0 text-[#193D35] dark:text-emerald-300">
                                        <Award size={15} aria-hidden="true" />
                                    </span>
                                    <span>Skill Certificates</span>
                                </Link>
                            </div>
                        </div>

                        {/* Right Column: Large Realistic Workspace Image (~50% Hero Width) */}
                        <motion.div
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            className="lg:col-span-6"
                        >
                            <div className="relative rounded-[28px] overflow-hidden border border-[var(--card-border)] bg-[var(--page-bg-secondary)] shadow-[0_24px_54px_rgba(25,61,53,0.09)] dark:shadow-[0_24px_54px_rgba(0,0,0,0.45)]">
                                <img
                                    src={heroWorkspaceImg}
                                    alt="Student developer working on a laptop in a sunlit modern study workspace"
                                    width={1200}
                                    height={960}
                                    loading="eager"
                                    fetchPriority="high"
                                    decoding="async"
                                    className="w-full aspect-[5/4] object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.02]"
                                />
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════════════
                     2. TECHNOLOGIES SECTION
                   ═══════════════════════════════════════════════════════════ */}
                <motion.section
                    id="technologies"
                    aria-labelledby="technology-quiz-categories"
                    {...sectionReveal}
                    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[var(--card-border)]/70 scroll-mt-20"
                >
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                        <div className="space-y-2 max-w-2xl">
                            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#42665B] dark:text-emerald-400">
                                Technologies
                            </span>
                            <h2 id="technology-quiz-categories" className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                Technology Quiz Categories Covered
                            </h2>
                            <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                                Master core languages, modern frameworks, relational and NoSQL databases, and cloud platforms with real question banks.
                                {hasPublishedCategory(activeTechs, getTechnologySeoBySlug('programming-fundamentals')?.categoryMatcher) && (
                                    <>
                                        {' '}Start with{' '}
                                        <Link to="/technologies/programming-fundamentals" className="font-semibold text-[#193D35] dark:text-emerald-400 hover:underline">
                                            Programming Fundamentals
                                        </Link>.
                                    </>
                                )}
                            </p>
                        </div>
                        <Link
                            to="/technologies"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#193D35] dark:text-emerald-400 hover:underline shrink-0"
                        >
                            <span>View All Technologies</span>
                            <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {availableCoreTechnologies.filter((tech) => tech.slug).map((tech) => (
                            <Link
                                key={tech.name}
                                to={`/technologies/${tech.slug}`}
                                className="saas-card p-4 sm:p-5 flex flex-col justify-between gap-4 group cursor-pointer"
                            >
                                <TechLogo name={tech.name} className="group-hover:scale-105 transition-transform duration-300" />
                                <div className="space-y-1">
                                    <h3 className="text-sm font-display font-bold text-[var(--foreground)] group-hover:text-[#193D35] dark:group-hover:text-emerald-300 transition-colors leading-snug">
                                        {tech.name}
                                    </h3>
                                    <p className="text-[11px] text-[var(--foreground-muted)] leading-snug">
                                        {tech.category}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </motion.section>

                {/* ═══════════════════════════════════════════════════════════
                     3. QUIZZES SECTION (Live Database Tracks & Counts)
                   ═══════════════════════════════════════════════════════════ */}
                <section
                    id="quizzes"
                    aria-labelledby="available-quizzes-heading"
                    className="bg-[var(--page-bg-secondary)]/55 border-y border-[var(--card-border)]/70 py-16 sm:py-20 scroll-mt-20"
                >
                    <motion.div {...sectionReveal} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                            <div className="space-y-2 max-w-2xl">
                                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#42665B] dark:text-emerald-400">
                                    Interactive Assessments
                                </span>
                                <h2 id="available-quizzes-heading" className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                    Practice Quizzes by Stack
                                </h2>
                                <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                                    Select a live technology quiz track below with verified question counts, instant explanations, and saved progress.
                                </p>
                            </div>
                            <Link
                                to="/technologies"
                                className="btn-primary text-xs sm:text-sm py-2.5 px-5 rounded-xl shrink-0"
                            >
                                <span>Start Free Quiz</span>
                                <ArrowRight size={15} aria-hidden="true" />
                            </Link>
                        </div>

                        {loadingCategories ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                                {[1, 2, 3, 4].map((n) => (
                                    <div key={n} className="h-56 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 animate-pulse flex flex-col justify-between">
                                        <div className="flex items-center justify-between">
                                            <div className="w-12 h-12 rounded-2xl bg-[var(--muted-bg)]" />
                                            <div className="h-6 w-20 rounded-full bg-[var(--muted-bg)]" />
                                        </div>
                                        <div className="space-y-2">
                                            <div className="h-5 w-2/3 rounded bg-[var(--muted-bg)]" />
                                            <div className="h-3 w-full rounded bg-[var(--muted-bg)]" />
                                        </div>
                                        <div className="h-10 w-full rounded-xl bg-[var(--muted-bg)]" />
                                    </div>
                                ))}
                            </div>
                        ) : activeTechs.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                                {activeTechs.slice(0, 8).map((cat) => {
                                    const seoTrack = getTechnologySeoBySlug(cat.slug || cat.name);
                                    const shortDesc = seoTrack?.h3s?.[0]
                                        || 'Session-based practice covering core syntax, concepts, and real scenarios.';
                                    return (
                                        <article
                                            key={cat.id || cat.name}
                                            className="saas-card p-5 flex flex-col justify-between gap-4"
                                        >
                                            <div className="space-y-3">
                                                <div className="flex items-start justify-between gap-2">
                                                    <TechLogo name={cat.name} />
                                                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--page-bg-secondary)] text-[#193D35] dark:text-emerald-300 border border-[var(--card-border)] shrink-0">
                                                        {Number(cat.questionCount || 0)} Questions
                                                    </span>
                                                </div>
                                                <div>
                                                    <h3 className="text-base font-display font-bold text-[var(--foreground)] leading-snug">
                                                        {cat.name}
                                                    </h3>
                                                    <p className="text-xs text-[var(--foreground-muted)] leading-relaxed mt-1 line-clamp-2">
                                                        {shortDesc}
                                                    </p>
                                                </div>
                                            </div>

                                            <Link
                                                to={`/technologies?q=${encodeURIComponent(cat.name)}&start=${encodeURIComponent(cat.name)}`}
                                                className="btn-primary w-full min-h-10 py-2.5 px-4 text-xs font-semibold rounded-xl"
                                            >
                                                <span>Start Quiz</span>
                                                <ArrowRight size={14} aria-hidden="true" />
                                            </Link>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="saas-card p-8 text-center space-y-3">
                                <p className="text-sm font-semibold text-[var(--foreground)]">
                                    Explore all active quiz categories on the Technologies directory.
                                </p>
                                <Link to="/technologies" className="btn-primary text-xs py-2.5 px-5 rounded-xl">
                                    Browse Quizzes <ArrowRight size={14} />
                                </Link>
                            </div>
                        )}

                        {activeTechs.length > 8 && (
                            <div className="mt-8 text-center">
                                <Link
                                    to="/technologies#quiz-tracks"
                                    className="btn-outline-soft text-xs sm:text-sm py-2.5 px-6 rounded-xl"
                                >
                                    <span>View All {activeTechs.length} Quiz Tracks</span>
                                    <ArrowRight size={14} aria-hidden="true" />
                                </Link>
                            </div>
                        )}
                    </motion.div>
                </section>

                {/* ═══════════════════════════════════════════════════════════
                     4. CODING GAMES SECTION
                   ═══════════════════════════════════════════════════════════ */}
                <motion.section
                    id="games"
                    aria-labelledby="coding-and-typing-games"
                    {...sectionReveal}
                    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 scroll-mt-20"
                >
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                        <div className="space-y-2 max-w-2xl">
                            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#42665B] dark:text-emerald-400">
                                Hands-On Practice
                            </span>
                            <h2 id="coding-and-typing-games" className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                Interactive Coding &amp; Typing Games
                            </h2>
                            <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                                Sharpen debugging speed, algorithm sequencing, SQL query writing, and developer typing fluency through interactive challenges.
                            </p>
                        </div>
                        <Link
                            to="/games"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#193D35] dark:text-emerald-400 hover:underline shrink-0"
                        >
                            <Gamepad2 size={16} aria-hidden="true" />
                            <span>Play Coding Games</span>
                            <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {featuredGames.map((game) => (
                            <Link
                                key={game.slug}
                                to={`/games/${game.slug}`}
                                className="saas-card overflow-hidden flex flex-col justify-between group cursor-pointer"
                            >
                                <div>
                                    <div className="h-44 w-full overflow-hidden border-b border-[var(--card-border)]">
                                        <GameArtwork slug={game.slug} title={game.title} />
                                    </div>
                                    <div className="p-5 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                                            <span className="px-2.5 py-0.5 rounded-full bg-[var(--page-bg-secondary)] text-[#193D35] dark:text-emerald-300 border border-[var(--card-border)]">
                                                {game.category}
                                            </span>
                                            <span className="text-[var(--foreground-muted)]">
                                                {game.difficulty || 'All Levels'}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-display font-bold text-[var(--foreground)] group-hover:text-[#193D35] dark:group-hover:text-emerald-300 transition-colors">
                                            {game.title}
                                        </h3>
                                        <p className="text-xs sm:text-[13px] text-[var(--foreground-muted)] leading-relaxed line-clamp-2">
                                            {game.description}
                                        </p>
                                    </div>
                                </div>
                                <div className="px-5 pb-5 pt-1 flex items-center justify-between text-xs font-semibold text-[#193D35] dark:text-emerald-400">
                                    <span>Play Challenge</span>
                                    <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </motion.section>

                {/* ═══════════════════════════════════════════════════════════
                     5. HOW HANGBUG WORKS (3 Steps + Platform Overview)
                   ═══════════════════════════════════════════════════════════ */}
                <section
                    id="how-it-works"
                    aria-labelledby="how-hangbug-works"
                    className="bg-[var(--page-bg-secondary)]/55 border-y border-[var(--card-border)]/70 py-16 sm:py-20 scroll-mt-20"
                >
                    <motion.div {...sectionReveal} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                        <div className="text-center max-w-2xl mx-auto space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#42665B] dark:text-emerald-400">
                                Simple Learning Workflow
                            </span>
                            <h2 id="how-hangbug-works" className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                How Hangbug Works for Students &amp; Developers
                            </h2>
                            <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                                Go from reading documentation to verifiable coding confidence in three structured steps.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {HOW_IT_WORKS_STEPS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div key={item.step} className="saas-card p-6 sm:p-7 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="w-11 h-11 rounded-xl bg-[#193D35] dark:bg-[#25544A] text-white flex items-center justify-center shadow-xs">
                                                <Icon size={20} aria-hidden="true" />
                                            </span>
                                            <span className="font-mono text-sm font-bold text-[var(--foreground-muted)]">
                                                {item.step}
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-lg font-display font-bold text-[var(--foreground)]">
                                                {item.title}
                                            </h3>
                                            <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Clean Crawlable Platform & Audience Overview */}
                        <div className="saas-card p-6 sm:p-8 space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                <div className="lg:col-span-5 space-y-2.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#42665B] dark:text-emerald-400">
                                        Programming Education and Coding Practice Platform
                                    </span>
                                    <h2 id="what-is-hangbug" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                                        What is Hangbug?
                                    </h2>
                                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                                        {OFFICIAL_BRAND_DESCRIPTION}
                                    </p>
                                    <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold">
                                        <Link to="/about" className="text-[#193D35] dark:text-emerald-400 hover:underline">
                                            About Hangbug →
                                        </Link>
                                        <Link to="/editorial-guidelines" className="text-[#193D35] dark:text-emerald-400 hover:underline">
                                            Editorial Guidelines →
                                        </Link>
                                    </div>
                                </div>

                                <div className="lg:col-span-7 space-y-3">
                                    <h3 className="text-base font-display font-bold text-[var(--foreground)]">
                                        Who Should Use Hangbug?
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                        <div className="p-4 rounded-xl bg-[var(--page-bg)] border border-[var(--card-border)] space-y-1.5">
                                            <p className="text-xs font-bold text-[#193D35] dark:text-emerald-400 flex items-center gap-1.5">
                                                <GraduationCap size={15} aria-hidden="true" /> CS &amp; Bootcamp Students
                                            </p>
                                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                                Review coursework with structured session quizzes and immediate explanations.
                                            </p>
                                        </div>
                                        <div className="p-4 rounded-xl bg-[var(--page-bg)] border border-[var(--card-border)] space-y-1.5">
                                            <p className="text-xs font-bold text-[#193D35] dark:text-emerald-400 flex items-center gap-1.5">
                                                <Code2 size={15} aria-hidden="true" /> Self-Taught Learners
                                            </p>
                                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                                Pair step-by-step guides with debugging, output prediction, and SQL challenges.
                                            </p>
                                        </div>
                                        <div className="p-4 rounded-xl bg-[var(--page-bg)] border border-[var(--card-border)] space-y-1.5">
                                            <p className="text-xs font-bold text-[#193D35] dark:text-emerald-400 flex items-center gap-1.5">
                                                <Briefcase size={15} aria-hidden="true" /> Interview Prep
                                            </p>
                                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                                Benchmark full-stack, cloud, and database readiness across web and Android.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </section>

                {/* ═══════════════════════════════════════════════════════════
                     6. LEADERBOARD SECTION (Actual Top Performers from DB)
                   ═══════════════════════════════════════════════════════════ */}
                <motion.section
                    id="leaderboard"
                    aria-labelledby="leaderboard-heading"
                    {...sectionReveal}
                    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 scroll-mt-20"
                >
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                        <div className="space-y-2 max-w-2xl">
                            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#42665B] dark:text-emerald-400">
                                Global Standings
                            </span>
                            <h2 id="leaderboard-heading" className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                Top Performing Learners
                            </h2>
                            <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                                Live rankings earned through completed technology quizzes, verified accuracy, and consistent practice.
                            </p>
                        </div>
                        <Link
                            to="/leaderboard"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#193D35] dark:text-emerald-400 hover:underline shrink-0"
                        >
                            <span>View Full Leaderboard</span>
                            <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="saas-card overflow-hidden">
                        {loadingLeaderboard ? (
                            <div className="p-6 space-y-4" aria-busy="true">
                                {[1, 2, 3, 4, 5].map((row) => (
                                    <div key={row} className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3 flex-1">
                                            <div className="w-9 h-9 rounded-full skeleton shrink-0" />
                                            <div className="w-10 h-10 rounded-full skeleton shrink-0" />
                                            <div className="space-y-2 flex-1 max-w-xs">
                                                <div className="h-4 w-2/3 rounded skeleton" />
                                                <div className="h-3 w-1/3 rounded skeleton" />
                                            </div>
                                        </div>
                                        <div className="h-7 w-20 rounded-full skeleton" />
                                    </div>
                                ))}
                            </div>
                        ) : topLearners.length > 0 ? (
                            <div className="divide-y divide-[var(--card-border)]">
                                {topLearners.map((learner) => (
                                    <div
                                        key={learner.id || learner.rank}
                                        className="px-4 sm:px-6 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-[var(--page-bg-secondary)]/50 transition-colors"
                                    >
                                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                            <div
                                                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border ${
                                                    learner.rank === 1
                                                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-400/50'
                                                        : learner.rank === 2
                                                            ? 'bg-slate-400/15 text-slate-600 dark:text-slate-300 border-slate-400/40'
                                                            : learner.rank === 3
                                                                ? 'bg-amber-700/15 text-amber-700 dark:text-amber-400 border-amber-600/40'
                                                                : 'bg-[var(--page-bg-secondary)] text-[var(--foreground-muted)] border-[var(--card-border)]'
                                                }`}
                                            >
                                                {learner.rank === 1 ? (
                                                    <Trophy size={15} aria-hidden="true" />
                                                ) : learner.rank === 2 ? (
                                                    <Medal size={15} aria-hidden="true" />
                                                ) : learner.rank === 3 ? (
                                                    <Award size={15} aria-hidden="true" />
                                                ) : (
                                                    `#${learner.rank}`
                                                )}
                                            </div>

                                            <div className="w-10 h-10 rounded-full bg-[#193D35]/10 dark:bg-emerald-500/15 text-[#193D35] dark:text-emerald-300 font-bold text-xs flex items-center justify-center overflow-hidden border border-[var(--card-border)] shrink-0">
                                                {renderLearnerAvatar(learner)}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-[var(--foreground)] truncate">
                                                    {learner.name}
                                                </p>
                                                <p className="text-xs text-[var(--foreground-muted)] truncate">
                                                    {learner.category || 'Programming Practice'} · {learner.quizzes} {learner.quizzes === 1 ? 'quiz' : 'quizzes'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 sm:gap-5 shrink-0 ml-auto">
                                            <span className="text-xs font-semibold text-[var(--foreground-secondary)]">
                                                {learner.score}% Avg
                                            </span>
                                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#193D35] dark:bg-[#25544A] text-white text-xs font-bold font-mono">
                                                <Zap size={12} className="text-[#D19A45] fill-[#D19A45]" aria-hidden="true" />
                                                {learner.xp.toLocaleString()} XP
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-10 text-center space-y-3">
                                <Trophy size={28} className="mx-auto text-[#D19A45]" aria-hidden="true" />
                                <p className="text-sm font-semibold text-[var(--foreground)]">
                                    No ranked quiz completions yet.
                                </p>
                                <p className="text-xs text-[var(--foreground-muted)] max-w-md mx-auto">
                                    Complete a technology quiz to earn XP and appear on the live Hangbug leaderboard.
                                </p>
                                <Link to="/technologies" className="btn-primary text-xs py-2.5 px-5 rounded-xl">
                                    Start First Quiz <ArrowRight size={14} />
                                </Link>
                            </div>
                        )}
                    </div>
                </motion.section>

                {/* ═══════════════════════════════════════════════════════════
                     7. CERTIFICATES SECTION
                   ═══════════════════════════════════════════════════════════ */}
                <section
                    id="certificates"
                    aria-labelledby="certificates-heading"
                    className="bg-[var(--page-bg-secondary)]/55 border-y border-[var(--card-border)]/70 py-16 sm:py-20 scroll-mt-20"
                >
                    <motion.div {...sectionReveal} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                            {/* Left Explanation */}
                            <div className="lg:col-span-6 space-y-5">
                                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#42665B] dark:text-emerald-400">
                                    Verified Credentials
                                </span>
                                <h2 id="certificates-heading" className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                    Score-Based Certificates &amp; Verification
                                </h2>
                                <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                                    Pass any supported technology quiz assessment with a score of <strong>80% or higher</strong> to unlock a downloadable Certificate of Completion with a unique verification ID.
                                </p>

                                <ul className="space-y-3 text-xs sm:text-sm text-[var(--foreground-secondary)]">
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2 size={17} className="text-[#193D35] dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                                        <span><strong>80%+ Passing Standard:</strong> Earned purely through verified quiz performance across published tracks.</span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <ShieldCheck size={17} className="text-[#193D35] dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                                        <span><strong>Unique Verification ID &amp; QR Lookup:</strong> Recruiters and peers can verify any credential online.</span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <Linkedin size={17} className="text-[#193D35] dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                                        <span><strong>Print, PDF &amp; LinkedIn Ready:</strong> Export cleanly or share your achievement directly to your profile.</span>
                                    </li>
                                </ul>

                                <div className="flex flex-wrap items-center gap-3 pt-2">
                                    <Link to="/technologies" className="btn-primary text-xs sm:text-sm py-3 px-6 rounded-xl">
                                        <span>Earn a Certificate</span>
                                        <ArrowRight size={15} aria-hidden="true" />
                                    </Link>
                                    <Link
                                        to={user ? '/dashboard/certificates' : '/certificate/view'}
                                        className="btn-outline-soft text-xs sm:text-sm py-3 px-5 rounded-xl"
                                    >
                                        <span>{user ? 'My Certificates' : 'Verify Certificate'}</span>
                                    </Link>
                                </div>
                            </div>

                            {/* Right Certificate Preview */}
                            <div className="lg:col-span-6">
                                <div className="saas-card p-6 sm:p-8 border-2 border-[#193D35]/20 dark:border-emerald-400/25 relative overflow-hidden">
                                    <div className="h-1.5 w-full bg-gradient-to-r from-[#193D35] via-[#42665B] to-[#D19A45] rounded-full mb-6" />

                                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                                        <BrandLogo variant="mark" size="md" />
                                        <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F3E5C5] text-[#193D35] border border-[#E2D0A6]">
                                            Credential Preview
                                        </span>
                                    </div>

                                    <div className="space-y-2 mb-6">
                                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--foreground-muted)]">
                                            Certificate of Completion
                                        </p>
                                        <h3 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                                            JavaScript &amp; Modern Web Stack
                                        </h3>
                                        <p className="text-xs sm:text-sm text-[var(--foreground-muted)]">
                                            Awarded upon passing the assessment with an 80%+ verified score.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3 pt-5 border-t border-[var(--card-border)] items-center">
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
                                                Threshold
                                            </p>
                                            <p className="text-sm font-display font-bold text-[#193D35] dark:text-emerald-300">
                                                80%+ Pass
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
                                                Credential ID
                                            </p>
                                            <p className="text-xs font-mono font-bold text-[var(--foreground)]">
                                                HB-CERT-XXXXXX
                                            </p>
                                        </div>
                                        <div className="flex justify-end">
                                            <div className="p-2 rounded-xl bg-[var(--page-bg-secondary)] border border-[var(--card-border)]">
                                                <QrCode size={24} className="text-[#193D35] dark:text-emerald-300" aria-hidden="true" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </section>

                {/* ═══════════════════════════════════════════════════════════
                     8. BLOG & EDITORIAL GUIDES + Q&A + FAQs
                   ═══════════════════════════════════════════════════════════ */}
                <motion.section
                    id="blog"
                    aria-labelledby="featured-tutorials"
                    {...sectionReveal}
                    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-16 scroll-mt-20"
                >
                    {/* Blog Editorial Grid */}
                    <div className="space-y-10">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                            <div className="space-y-2 max-w-2xl">
                                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#42665B] dark:text-emerald-400">
                                    Developer Blog
                                </span>
                                <h2 id="featured-tutorials" className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                    Latest Tutorials &amp; Study Guides
                                </h2>
                                <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                                    In-depth programming tutorials, code walkthroughs, and interview preparation guides paired with practice quizzes.
                                </p>
                            </div>
                            <Link
                                to="/blog"
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#193D35] dark:text-emerald-400 hover:underline shrink-0"
                            >
                                <span>Browse All Articles</span>
                                <ArrowRight size={15} aria-hidden="true" />
                            </Link>
                        </div>

                        {loadingBlog ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[1, 2, 3].map((n) => (
                                    <div key={n} className="h-56 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] p-6 animate-pulse flex flex-col justify-between">
                                        <div className="h-5 w-24 rounded-full bg-[var(--muted-bg)]" />
                                        <div className="space-y-2">
                                            <div className="h-5 w-4/5 rounded bg-[var(--muted-bg)]" />
                                            <div className="h-3 w-full rounded bg-[var(--muted-bg)]" />
                                            <div className="h-3 w-2/3 rounded bg-[var(--muted-bg)]" />
                                        </div>
                                        <div className="h-4 w-28 rounded bg-[var(--muted-bg)]" />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {blogArticles.slice(0, 6).map((article) => (
                                    <Link
                                        key={article.slug}
                                        to={`/blog/${article.slug}`}
                                        className="saas-card p-6 flex flex-col justify-between gap-4 group cursor-pointer"
                                    >
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                                                <span className="px-2.5 py-0.5 rounded-full bg-[var(--page-bg-secondary)] text-[#193D35] dark:text-emerald-300 border border-[var(--card-border)]">
                                                    {article.category || 'Guide'}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-[var(--foreground-muted)]">
                                                    <Clock size={12} aria-hidden="true" />
                                                    {article.readingTimeMinutes || 8} min read
                                                </span>
                                            </div>
                                            <h3 className="text-base sm:text-lg font-display font-bold text-[var(--foreground)] group-hover:text-[#193D35] dark:group-hover:text-emerald-300 transition-colors leading-snug">
                                                {article.title}
                                            </h3>
                                            <p className="text-xs sm:text-[13px] text-[var(--foreground-muted)] line-clamp-2 leading-relaxed">
                                                {article.excerpt || article.summary}
                                            </p>
                                        </div>

                                        <div className="pt-3 border-t border-[var(--card-border)] flex items-center justify-between text-xs">
                                            <span className="text-[var(--foreground-muted)]">
                                                {formatShortDate(article.publishedAt || article.updatedAt)}
                                            </span>
                                            <span className="font-semibold text-[#193D35] dark:text-emerald-400 inline-flex items-center gap-1">
                                                Read Article <ArrowRight size={13} aria-hidden="true" />
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Direct-Answer Programming Q&A Preview */}
                    <section aria-labelledby="popular-programming-questions" className="space-y-6 pt-8 border-t border-[var(--card-border)]">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                            <div className="space-y-1">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#42665B] dark:text-emerald-400">
                                    <Sparkles size={13} aria-hidden="true" /> Programming Q&amp;A
                                </span>
                                <h2 id="popular-programming-questions" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                    Popular Programming Questions &amp; Direct Answers
                                </h2>
                            </div>
                            <Link to="/questions" className="text-xs sm:text-sm font-semibold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0">
                                Explore All Q&amp;A Guides <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {AEO_QUESTIONS.slice(0, 3).map((item) => (
                                <Link
                                    key={item.slug}
                                    to={`/questions/${item.slug}`}
                                    className="saas-card p-5 flex flex-col justify-between gap-3 group cursor-pointer"
                                >
                                    <div className="space-y-2">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#193D35] dark:text-emerald-400">
                                            {item.track}
                                        </span>
                                        <h3 className="text-sm font-display font-bold text-[var(--foreground)] group-hover:text-[#193D35] dark:group-hover:text-emerald-300 transition-colors leading-snug">
                                            {item.question}
                                        </h3>
                                        <p className="text-xs text-[var(--foreground-muted)] line-clamp-2 leading-relaxed">
                                            {item.directAnswer}
                                        </p>
                                    </div>
                                    <span className="text-xs font-semibold text-[#193D35] dark:text-emerald-400">
                                        Read direct answer →
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* Dedicated Monetag In-Page Push / Ad Space */}
                    <MonetagAdSpace slot="home" />

                    {/* Homepage Frequently Asked Questions */}
                    <FaqSection
                        id="homepage-faq"
                        title="Frequently Asked Questions About Hangbug"
                        subtitle="Direct answers about practicing programming quizzes online, coding games, cross-platform sync, and score-based certificates."
                        faqs={PAGE_FAQS.home}
                        footerLink={{ label: 'Browse All Q&A Guides', to: '/questions' }}
                    />
                </motion.section>
            </main>

            <Footer />
        </div>
    );
}
