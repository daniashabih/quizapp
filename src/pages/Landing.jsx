import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'motion/react';
import {
    Search, ArrowRight, ShieldCheck, Trophy, Sparkles, BrainCircuit,
    Award, BarChart3, Users, QrCode, Linkedin, CheckCircle2, Zap,
    Code2, Gamepad2, Keyboard, BookOpen, GraduationCap, Briefcase, BookmarkCheck, Play
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BrandLogo from '../components/BrandLogo';
import FaqSection from '../components/FaqSection';
import usePageSeo from '../hooks/usePageSeo';
import { useAuth } from '../context/AuthContext';
import attemptService from '../services/attemptService';
import { getTechnologySeoBySlug, SEO_PAGES_CONFIG } from '../config/seoPagesConfig';
import { OFFICIAL_BRAND_DESCRIPTION, OFFICIAL_META_DESCRIPTION } from '../config/brandEntity';
import { hasPublishedCategory } from '../utils/categoryAvailability';
import { AEO_QUESTIONS, PAGE_FAQS } from '../services/aeoContent';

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

export default function Landing() {
    usePageSeo({
        title: SEO_PAGES_CONFIG.home.title,
        description: OFFICIAL_META_DESCRIPTION,
        canonicalPath: '/',
        schemaType: 'WebPage',
        includeApplicationSchema: true,
        breadcrumbs: [
            { name: 'Home', path: '/' }
        ]
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('assessment');
    const [technologies, setTechnologies] = useState([]);
    const [savedAttempts, setSavedAttempts] = useState([]);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await axios.get('/categories');
                if (Array.isArray(res.data)) {
                    setTechnologies(res.data);
                }
            } catch {
                // silent
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        if (!user) {
            setSavedAttempts([]);
            return;
        }
        let isMounted = true;
        attemptService.getInProgressAttempts()
            .then(res => {
                if (!isMounted) return;
                const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
                setSavedAttempts(list.slice(0, 2));
            })
            .catch(() => {
                if (isMounted) setSavedAttempts([]);
            });
        return () => { isMounted = false; };
    }, [user]);

    // Filter only categories with active questions (> 0) and enabled
    const activeTechs = technologies.filter(t => t && t.isEnabled !== false && Number(t.questionCount || 0) > 0);
    const isTechnologyAvailable = (tech) => {
        const seoConfig = tech.slug ? getTechnologySeoBySlug(tech.slug) : null;
        const matchNames = seoConfig?.categoryMatcher
            || (tech.name === 'Node.js & Express.js'
                ? ['Express JS and Node JS']
                : [tech.name]);
        return hasPublishedCategory(activeTechs, matchNames);
    };
    const availableCoreTechnologies = CORE_TECHNOLOGIES.filter(isTechnologyAvailable);
    const filteredTechs = activeTechs.filter(t => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return true;
        const name = (t.name || '').toLowerCase();
        const slug = (t.slug || '').toLowerCase();
        const isCSharpQuery = q === 'c#' || q === 'csharp' || q === 'c sharp' ||
            ['c-sharp', 'dotnet', '.net', 'c sharp', 'csharp'].some(
                alias => alias === q || (q.length >= 2 && alias.includes(q))
            );
        if (isCSharpQuery && (name === 'c#' || slug === 'csharp')) return true;
        return name.includes(q) || slug.includes(q);
    });
    const totalQuestions = activeTechs.reduce((sum, t) => sum + (t.questionCount || 0), 0);

    return (
        <div className="min-h-screen w-full bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col overflow-x-clip relative transition-colors duration-300">
            {/* Background ambient glowing gradients */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-0 left-[-5%] w-[500px] h-[500px] bg-[#193D35]/5 rounded-full blur-[140px]" />
                <div className="absolute bottom-0 right-[-5%] w-[450px] h-[450px] bg-[#D19A45]/5 rounded-full blur-[140px]" />
            </div>

            {/* Fixed Navbar at Top */}
            <Navbar />

            {/* Main Center Hero & Content Section */}
            <main id="main-content" className="flex-1 pt-24 sm:pt-28 lg:pt-32 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex flex-col justify-center relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto w-full">

                    {/* Left Column: Headline, Search, CTA, Quick Stats */}
                    <div className="lg:col-span-6 flex flex-col justify-center space-y-4 lg:space-y-5">
                        {/* Live Pill Badge */}
                        <div>
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3E5C5] text-[#193D35] text-xs font-semibold tracking-wide border border-[#E2D0A6] shadow-xs">
                                <span className="w-2 h-2 rounded-full bg-[#D19A45] animate-pulse" />
                                Programming Education and Coding Practice Platform
                            </div>
                        </div>

                        {/* Title — rendered immediately at opacity 1 for optimal LCP */}
                        <h1 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-[var(--foreground)] tracking-tight leading-[1.12]">
                            Learn Programming, <br className="hidden sm:inline" />
                            Practice <span className="text-gradient">Tech Quizzes</span> &amp; Earn Certificates
                        </h1>

                        {/* Subtitle */}
                        <p className="text-sm sm:text-base text-[var(--foreground-muted)] max-w-xl font-normal leading-relaxed">
                            {OFFICIAL_BRAND_DESCRIPTION}
                        </p>

                        {/* Technology Search Bar */}
                        <div className="w-full max-w-lg space-y-2 pt-1">
                            <div className="relative flex items-center">
                                <Search className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] pointer-events-none" size={18} aria-hidden="true" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && searchQuery.trim()) {
                                            navigate(`/technologies?q=${encodeURIComponent(searchQuery.trim())}`);
                                        }
                                    }}
                                    aria-label="Search technology quizzes"
                                    placeholder="Search technology (e.g. HTML, Azure, SQL Server, React)…"
                                    className="input-field pl-10 sm:pl-11 pr-24 xs:pr-32 py-3 text-sm rounded-2xl border-[var(--input-border)] focus:border-[#193D35] shadow-sm"
                                />
                                <Link
                                    to={searchQuery.trim() ? `/technologies?q=${encodeURIComponent(searchQuery.trim())}` : '/technologies'}
                                    className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 btn-primary text-xs py-2 px-2.5 xs:px-4 rounded-xl shadow-xs inline-flex items-center gap-1"
                                    aria-label="Explore all technologies"
                                >
                                    Explore <ArrowRight size={13} />
                                </Link>
                            </div>

                            {/* Live Search Quick Results */}
                            {searchQuery.trim() && (
                                <motion.div
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="p-3 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xl space-y-1.5"
                                >
                                    <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider px-2">Matching Techs</p>
                                    {filteredTechs.length > 0 ? (
                                        <div className="grid grid-cols-1 xs:grid-cols-2 gap-1.5">
                                            {filteredTechs.map(t => (
                                                <Link
                                                    key={t.id || t.name}
                                                    to={(t.slug || getTechnologySeoBySlug(t.name)?.slug) ? `/technologies/${t.slug || getTechnologySeoBySlug(t.name)?.slug}` : `/technologies?q=${encodeURIComponent(t.name)}`}
                                                    className="flex items-center justify-between gap-2 p-2 rounded-xl hover:bg-[var(--muted-bg)] transition-colors text-xs font-semibold text-[var(--foreground)]"
                                                >
                                                    <span className="truncate">{t.name}</span>
                                                    <span className="text-[10px] text-[var(--foreground-muted)] font-normal shrink-0">{t.questionCount || 0} Qs</span>
                                                </Link>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-[var(--foreground-muted)] p-2 font-medium">No technologies match "{searchQuery}"</p>
                                    )}
                                </motion.div>
                            )}
                        </div>

                        {/* CTA Action Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className="flex flex-wrap items-center gap-3 pt-2"
                        >
                            {user ? (
                                <>
                                    <Link to="/technologies" className="btn-primary w-full xs:w-auto justify-center text-sm py-3 px-6 rounded-2xl shadow-md group min-h-11">
                                        Start a Tech Quiz
                                        <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                                    </Link>
                                    <Link to="/dashboard" className="btn-secondary w-full xs:w-auto justify-center text-sm py-3 px-5 rounded-2xl min-h-11">
                                        Go to Dashboard
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link to="/technologies" className="btn-primary w-full xs:w-auto justify-center text-sm py-3 px-6 rounded-2xl shadow-md group min-h-11">
                                        Start Free Quiz
                                        <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                                    </Link>
                                    <Link to="/register" className="btn-secondary w-full xs:w-auto justify-center text-sm py-3 px-5 rounded-2xl min-h-11">
                                        Create Free Account
                                    </Link>
                                </>
                            )}
                            <Link to="/technologies" className="btn-secondary w-full xs:w-auto justify-center text-sm py-3 px-5 rounded-2xl min-h-11">
                                Browse {activeTechs.length > 0 ? `${activeTechs.length}+ Tech Tracks` : 'Technologies'}
                            </Link>
                            <Link to="/games" className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs sm:text-sm font-bold text-[#193D35] dark:text-emerald-400 hover:underline">
                                <Gamepad2 size={15} aria-hidden="true" /> Play Coding Games
                            </Link>
                        </div>

                        {/* Non-intrusive Resume Banner for Returning Logged-In Learners */}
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
                                            resumeDirect: true
                                        }
                                    })}
                                    className="btn-primary text-xs py-2 px-3.5 rounded-xl min-h-[40px] cursor-pointer shrink-0"
                                >
                                    <Play size={12} className="fill-current" aria-hidden="true" /> Resume
                                </button>
                            </div>
                        )}

                        {/* Quick Metrics Bar */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="pt-4 border-t border-[var(--card-border)] grid grid-cols-3 gap-2 sm:gap-4 max-w-lg"
                            <div>
                                <p className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">{activeTechs.length || 17}+</p>
                                <p className="text-[11px] text-[var(--foreground-muted)] font-semibold">Active Tech Tracks</p>
                            </div>
                            <div>
                                <p className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">{totalQuestions > 0 ? `${totalQuestions}+` : '4,700+'}</p>
                                <p className="text-[11px] text-[var(--foreground-muted)] font-semibold">Live Questions</p>
                            </div>
                            <div>
                                <p className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">100%</p>
                                <p className="text-[11px] text-[var(--foreground-muted)] font-semibold">Score-Based Evaluation</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Interactive Showcase Box */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.1, 0.25, 1.0] }}
                        className="lg:col-span-6 flex flex-col justify-center"
                    >
                        {/* Interactive Mode Pills */}
                        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] mb-3 self-stretch sm:self-start overflow-x-auto no-scrollbar max-w-full">
                            {[
                                { id: 'assessment', label: 'Live Quiz Demo', icon: Sparkles },
                                { id: 'features', label: 'Key Features', icon: BrainCircuit },
                                { id: 'certificate', label: 'Score Certificate', icon: Award },
                                { id: 'path', label: 'How It Works', icon: Trophy }
                            ].map(tab => {
                                const Icon = tab.icon;
                                const isSelected = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                            isSelected
                                                ? 'bg-[#193D35] text-[#FCFAF4] shadow-xs'
                                                : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--card-bg)]'
                                        }`}
                                    >
                                        <Icon size={13} />
                                        <span>{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Interactive Tab Card Display */}
                        <h2 className="sr-only">Interactive Assessment &amp; Platform Highlights</h2>
                        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden transition-all duration-300 min-h-[330px] flex flex-col justify-between">
                            <AnimatePresence mode="wait">
                                {activeTab === 'assessment' && (
                                    <motion.div
                                        key="assessment"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.25 }}
                                        className="space-y-4 my-auto"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <BrandLogo variant="mark" size="md" />
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-[var(--foreground)] truncate">Hangbug Assessment</p>
                                                    <p className="text-[10px] text-[var(--foreground-muted)] truncate">Interactive Technology MCQ Quiz</p>
                                                </div>
                                            </div>
                                            <span className="badge-emerald text-[10px] font-bold shrink-0">Live Simulation</span>
                                        </div>

                                        <div className="p-3.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                                            <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
                                                <span className="text-xs font-semibold text-[var(--foreground)]">Web Development &amp; Programming Track</span>
                                                <span className="text-[10px] font-bold text-[#193D35]">Question 12/15</span>
                                            </div>
                                            <div className="progress-bar overflow-hidden h-2 bg-[#F4EFE6] rounded-full">
                                                <motion.div
                                                    className="h-full bg-[#193D35] rounded-full"
                                                    initial={{ width: '0%' }}
                                                    animate={{ width: '80%' }}
                                                    transition={{ duration: 1 }}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2.5">
                                            {[
                                                { label: 'Score Rate', value: '94%', color: 'text-[#193D35]' },
                                                { label: 'Avg Speed', value: '18s / Q', color: 'text-[#193D35]' },
                                                { label: 'Current Streak', value: '7 Days', color: 'text-[#D19A45]' },
                                                { label: 'Certificate Target', value: '80%+ Pass', color: 'text-[#193D35]' },
                                            ].map((stat) => (
                                                <div key={stat.label} className="p-2.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                                                    <p className="text-[9px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">{stat.label}</p>
                                                    <p className={`text-sm font-display font-bold ${stat.color}`}>{stat.value}</p>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F3E5C5] border border-[#E2D0A6]">
                                            <Zap size={14} className="text-[#D19A45] animate-bounce shrink-0" />
                                            <p className="text-[11px] font-semibold text-[#193D35]">Instant answer checking, progress saving &amp; score certificates!</p>
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'features' && (
                                    <motion.div
                                        key="features"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.25 }}
                                        className="grid grid-cols-1 xs:grid-cols-2 gap-3 my-auto"
                                    >
                                        {[
                                            { icon: BrainCircuit, title: "MCQ Tech Quizzes", desc: "Session-based multiple-choice quizzes across programming tracks.", color: "text-[#193D35]" },
                                            { icon: ShieldCheck, title: "Score-Based Certs", desc: "Shareable certificates with verification ID, QR code & LinkedIn share.", color: "text-[#193D35]" },
                                            { icon: BarChart3, title: "Progress Tracking", desc: "Track quiz scores, accuracy, and resume saved quizzes anytime.", color: "text-[#193D35]" },
                                            { icon: Trophy, title: "Coding & Typing Games", desc: "Practice syntax, logic, and typing speed with interactive games.", color: "text-[#D19A45]" },
                                        ].map((feat, i) => {
                                            const Icon = feat.icon;
                                            return (
                                                <div key={i} className="p-3.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] flex flex-col justify-between">
                                                    <div className="flex items-center gap-2 mb-1.5">
                                                        <div className={`p-1.5 rounded-lg bg-[#F3E5C5] border border-[#E2D0A6] shadow-2xs ${feat.color}`}>
                                                            <Icon size={16} />
                                                        </div>
                                                        <h3 className="text-xs font-bold text-[var(--foreground)]">{feat.title}</h3>
                                                    </div>
                                                    <p className="text-[11px] text-[var(--foreground-muted)] leading-snug">{feat.desc}</p>
                                                </div>
                                            );
                                        })}
                                    </motion.div>
                                )}

                                {activeTab === 'certificate' && (
                                    <motion.div
                                        key="certificate"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.25 }}
                                        className="my-auto space-y-3"
                                    >
                                        <div className="p-4 rounded-2xl bg-[#193D35] text-[#FCFAF4] shadow-md relative overflow-hidden border border-[#193D35]">
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                                <BrandLogo variant="mark" size="sm" />
                                                <span className="text-[10px] font-semibold tracking-wider uppercase bg-[#D19A45]/30 px-2 py-0.5 rounded-full text-white border border-[#D19A45]/40">Score-Based Certificate</span>
                                            </div>
                                            <p className="text-[10px] text-[#F3E5C5] uppercase tracking-widest font-semibold">Certificate of Completion</p>
                                            <h3 className="text-base sm:text-lg font-display font-bold mb-1">JavaScript &amp; Modern Web Stack</h3>
                                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/20 text-xs">
                                                <div>
                                                    <p className="text-[9px] text-[#F3E5C5]">Issued To</p>
                                                    <p className="font-bold text-white">Verified Learner</p>
                                                </div>
                                                <div className="text-left xs:text-right">
                                                    <p className="text-[9px] text-[#F3E5C5]">Score</p>
                                                    <p className="font-bold text-white font-extrabold">96% (Pass)</p>
                                                </div>
                                                <div className="p-1.5 bg-white/10 rounded-lg backdrop-blur-xs shrink-0">
                                                    <QrCode size={20} className="text-white" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--foreground-muted)] px-1">
                                            <div className="flex items-center gap-1.5">
                                                <CheckCircle2 size={14} className="text-[#67966D]" />
                                                <span className="font-medium">LinkedIn Shareable</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Linkedin size={14} className="text-[#193D35]" />
                                                <span className="font-medium">Online ID Verification</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'path' && (
                                    <motion.div
                                        key="path"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.25 }}
                                        className="my-auto space-y-2.5"
                                    >
                                        {[
                                            { step: "01", title: "Select Technology", desc: "Choose from HTML, CSS, JavaScript, PHP, Laravel, MySQL, C#, and more." },
                                            { step: "02", title: "Practice MCQ Quiz", desc: "Complete session-based multiple-choice questions with instant feedback." },
                                            { step: "03", title: "Track Performance", desc: "Review your score, accuracy, and progress across sessions." },
                                            { step: "04", title: "Earn Certificate", desc: "Unlock a shareable score-based certificate on 80%+ score." },
                                        ].map((item, i) => (
                                            <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                                                <div className="w-7 h-7 rounded-lg bg-[#193D35] text-[#FCFAF4] flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                                                    {item.step}
                                                </div>
                                                <div>
                                                    <h3 className="text-xs font-bold text-[var(--foreground)]">{item.title}</h3>
                                                    <p className="text-[11px] text-[var(--foreground-muted)]">{item.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>

                </div>

                {/* Crawlable Platform Overview Sections for Search Engines, AI Overviews & Learners */}
                <div className="mt-16 sm:mt-20 space-y-14 border-t border-[var(--card-border)] pt-12">

                    {/* Section 1: What is Hangbug? */}
                    <section aria-labelledby="what-is-hangbug" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-10 shadow-xs space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3E5C5] text-[#193D35] text-xs font-bold border border-[#E2D0A6]">
                            <BookOpen size={13} /> Platform Overview
                        </div>
                        <h2 id="what-is-hangbug" className="text-2xl sm:text-3xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                            What is Hangbug?
                        </h2>
                        <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed max-w-4xl">
                            {OFFICIAL_BRAND_DESCRIPTION}
                        </p>
                        <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed max-w-4xl">
                            Review our <Link to="/about" className="font-semibold text-[#193D35] dark:text-emerald-400 underline">About Hangbug</Link> platform overview or read how our educational guides and quizzes are reviewed in our <Link to="/editorial-guidelines" className="font-semibold text-[#193D35] dark:text-emerald-400 underline">Editorial Guidelines</Link>.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                            <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] space-y-1.5">
                                <h3 className="text-sm font-display font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <BookOpen size={15} className="text-[#193D35]" /> Technology MCQ Quizzes
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    Practice structured, session-based programming quizzes and web development quizzes with immediate answer checking, explanations, and saved progress resumption.
                                </p>
                            </div>
                            <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] space-y-1.5">
                                <h3 className="text-sm font-display font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <Gamepad2 size={15} className="text-[#193D35]" /> Coding &amp; Typing Games
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    Reinforce syntax and logic with interactive programming challenges, code arrangement, output prediction, SQL queries, and typing speed coding games.
                                </p>
                            </div>
                            <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] space-y-1.5">
                                <h3 className="text-sm font-display font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <BarChart3 size={15} className="text-[#193D35]" /> Performance &amp; Progress
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    Track quiz scores, accuracy rates, completed sessions, typing speed (WPM), and rankings on the global developer leaderboard.
                                </p>
                            </div>
                            <div className="p-4 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] space-y-1.5">
                                <h3 className="text-sm font-display font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <Award size={15} className="text-[#193D35]" /> Score-Based Certificates
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    Earn downloadable score-based certificates upon achieving 80% or higher on quiz assessments and share them directly on LinkedIn.
                                </p>
                            </div>
                        </div>
                        {/* Who Should Use Hangbug? */}
                        <div className="pt-4 border-t border-[var(--card-border)] space-y-3">
                            <h3 className="text-base sm:text-lg font-display font-extrabold text-[var(--foreground)]">
                                Who Should Use Hangbug?
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                                <div className="p-4 rounded-2xl bg-[var(--page-bg)] border border-[var(--card-border)] space-y-1.5">
                                    <p className="text-xs font-extrabold text-[#193D35] dark:text-emerald-400 flex items-center gap-1.5">
                                        <GraduationCap size={15} aria-hidden="true" /> CS &amp; Bootcamp Students
                                    </p>
                                    <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                        Review coursework in HTML, JavaScript, SQL, PHP, Python, and Dart with structured session-based quizzes and immediate explanations.
                                    </p>
                                </div>
                                <div className="p-4 rounded-2xl bg-[var(--page-bg)] border border-[var(--card-border)] space-y-1.5">
                                    <p className="text-xs font-extrabold text-[#193D35] dark:text-emerald-400 flex items-center gap-1.5">
                                        <Code2 size={15} aria-hidden="true" /> Self-Taught Learners
                                    </p>
                                    <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                        Pair step-by-step developer tutorials with hands-on debugging, output prediction, and SQL challenges to turn reading into active skill.
                                    </p>
                                </div>
                                <div className="p-4 rounded-2xl bg-[var(--page-bg)] border border-[var(--card-border)] space-y-1.5">
                                    <p className="text-xs font-extrabold text-[#193D35] dark:text-emerald-400 flex items-center gap-1.5">
                                        <Briefcase size={15} aria-hidden="true" /> Interview-Prepping Developers
                                    </p>
                                    <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                        Benchmark full-stack, cloud, database, and DevOps readiness across web and Android, track accuracy trends, and earn score-based certificates.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                    <section aria-labelledby="technology-quiz-categories" className="space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                            <div>
                                <h2 id="technology-quiz-categories" className="text-2xl sm:text-3xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                    Technology Quiz Categories Covered
                                </h2>
                                <p className="text-xs sm:text-sm text-[var(--foreground-muted)] mt-1 max-w-3xl">
                                    Start online coding practice across technology tracks with published questions.
                                    {hasPublishedCategory(activeTechs, getTechnologySeoBySlug('programming-fundamentals')?.categoryMatcher) && (
                                        <>
                                            {' '}Explore{' '}
                                            <Link to="/technologies/programming-fundamentals" className="font-semibold text-[#193D35] dark:text-emerald-400 hover:underline">
                                                Programming Fundamentals
                                            </Link>.
                                        </>
                                    )}
                                </p>
                            </div>
                            <Link to="/technologies" className="text-xs font-bold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0">
                                View All Technology Quizzes <ArrowRight size={13} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                            {availableCoreTechnologies.filter(tech => tech.slug).map((tech) => (
                                <Link
                                    key={tech.name}
                                    to={`/technologies/${tech.slug}`}
                                    className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] transition-all flex flex-col justify-between gap-1.5 shadow-2xs group"
                                >
                                    <h3 className="text-sm font-display font-bold text-[var(--foreground)] group-hover:text-[#193D35] transition-colors">
                                        {tech.name}
                                    </h3>
                                    <p className="text-[11px] text-[var(--foreground-muted)]">
                                        {tech.category}
                                    </p>
                                </Link>
                            ))}
                        </div>
                        {availableCoreTechnologies.some(tech => !tech.slug) && (
                            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[var(--foreground-muted)]">
                            <span className="font-semibold text-[var(--foreground-secondary)]">Additional Catalog Stacks:</span>
                            {availableCoreTechnologies.filter(tech => !tech.slug).map((tech) => (
                                <span
                                    key={tech.name}
                                    className="px-2.5 py-1 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] font-medium text-[var(--foreground)]"
                                >
                                    {tech.name}
                                </span>
                            ))}
                            </div>
                        )}
                    </section>

                    {/* Section 3: Interactive Coding & Typing Games */}
                    <section aria-labelledby="coding-and-typing-games" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                            <div>
                                <h2 id="coding-and-typing-games" className="text-2xl sm:text-3xl font-display font-extrabold text-[var(--foreground)] tracking-tight">
                                    Interactive Coding &amp; Typing Games
                                </h2>
                                <p className="text-xs sm:text-sm text-[var(--foreground-muted)] mt-1 max-w-3xl">
                                    Alongside programming quizzes, Hangbug offers 14 interactive browser-based coding and typing games to help developers practice programming logic, code comprehension, and keyboard fluency.
                                </p>
                            </div>
                            <Link to="/games" className="btn-primary text-xs py-2.5 px-4 rounded-xl shrink-0">
                                Explore Games Hub <ArrowRight size={13} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="p-5 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] space-y-3">
                                <h3 className="text-base font-display font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <Code2 size={18} className="text-[#193D35] dark:text-emerald-400" /> Coding Games for Problem Solving
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    Practice arranging code blocks, identifying syntax mistakes in learning snippets, predicting program outputs, and writing relational database queries:
                                </p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {[
                                        { name: 'Code Puzzle', to: '/games/code-puzzle' },
                                        { name: 'Find the Bug', to: '/games/find-the-bug' },
                                        { name: 'Output Predictor', to: '/games/output-predictor' },
                                        { name: 'Code Scramble', to: '/games/code-scramble' },
                                        { name: 'Missing Code', to: '/games/missing-code' },
                                        { name: 'Logic Builder', to: '/games/logic-builder' },
                                        { name: 'SQL Challenge', to: '/games/sql-challenge' },
                                        { name: 'Memory Match', to: '/games/memory-match' },
                                    ].map(g => (
                                        <Link key={g.name} to={g.to} className="px-2.5 py-1 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] text-xs font-semibold text-[var(--foreground)] transition-colors">
                                            {g.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            <div className="p-5 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] space-y-3">
                                <h3 className="text-base font-display font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <Keyboard size={18} className="text-[#193D35]" /> Typing Games for Developer Speed
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    Build typing accuracy and Words Per Minute (WPM) speed using real programming keywords, brackets, operators, and code snippets:
                                </p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {[
                                        { name: 'Speed Typing', to: '/games/speed-typing' },
                                        { name: 'Code Typing', to: '/games/code-typing' },
                                        { name: '60-Second Challenge', to: '/games/sixty-second-challenge' },
                                        { name: 'Error-Free Typing', to: '/games/error-free-typing' },
                                        { name: 'Syntax Typing', to: '/games/syntax-typing' },
                                        { name: 'Word Rain', to: '/games/word-rain' },
                                    ].map(g => (
                                        <Link key={g.name} to={g.to} className="px-2.5 py-1 rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] text-xs font-semibold text-[var(--foreground)] transition-colors">
                                            {g.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 4: How Hangbug Works & Score-Based Certificates */}
                    <section aria-labelledby="how-hangbug-works" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                        <div className="lg:col-span-7 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 space-y-4 flex flex-col justify-between">
                            <div className="space-y-3">
                                <h2 id="how-hangbug-works" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                                    How Hangbug Works for Students &amp; Developers
                                </h2>
                                <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                                    Whether you are a computer science student reviewing coursework, a self-taught programmer learning web development, or a developer preparing for technical assessments, getting started takes only a few minutes:
                                </p>
                                <ol className="space-y-2.5 text-xs sm:text-sm text-[var(--foreground-muted)] pt-1">
                                    <li className="flex items-start gap-2.5">
                                        <span className="w-5 h-5 rounded-full bg-[#193D35] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                                        <span><strong>Create Your Account or Explore Publicly:</strong> Browse available technology tracks and play interactive games, or sign in to save your quiz progress and scores.</span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <span className="w-5 h-5 rounded-full bg-[#193D35] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                                        <span><strong>Practice Session-Based Quizzes:</strong> Select a technology session (or complete track), answer MCQ questions with instant verification, or pause and resume later.</span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <span className="w-5 h-5 rounded-full bg-[#193D35] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
                                        <span><strong>Earn &amp; Share Score-Based Certificates:</strong> Score 80% or higher on a quiz assessment to earn a score-based certificate with a verification ID and share it on LinkedIn.</span>
                                    </li>
                                </ol>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--card-border)]">
                                <Link to="/register" className="btn-primary text-xs py-2.5 px-5 rounded-xl">
                                    Create Free Account <ArrowRight size={13} />
                                </Link>
                                <Link to="/about" className="btn-secondary text-xs py-2.5 px-5 rounded-xl">
                                    Learn More About Hangbug
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-5 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 space-y-4 flex flex-col justify-between">
                            <div className="space-y-3">
                                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                                    Score-Based Certificates &amp; LinkedIn Sharing
                                </h2>
                                <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                                    When you pass a technology quiz on Hangbug with a score of 80% or above, the platform generates a digital score-based Certificate of Completion recording your name, technology category, score percentage, issue date, and unique verification ID.
                                </p>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    You can download your certificate, share its verification link directly on LinkedIn, read step-by-step developer guides on the{' '}
                                    <Link to="/blog" className="font-semibold text-[#193D35] dark:text-emerald-400 hover:underline">
                                        Hangbug Blog
                                    </Link>, or{' '}
                                    <Link to="/contact" className="font-semibold text-[#193D35] dark:text-emerald-400 hover:underline">
                                        contact support
                                    </Link>{' '}
                                    with any questions.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--card-border)] text-xs">
                                <Link to="/technologies" className="font-bold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1">
                                    Start a Technology Quiz <ArrowRight size={13} />
                                </Link>
                                <div className="flex items-center gap-3">
                                    <Link to="/leaderboard" className="font-semibold text-[var(--foreground-muted)] hover:text-[var(--foreground)]">
                                        Top Learners &amp; Leaderboard Rankings
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 5: Featured Developer Tutorials & Learning Guides */}
                    <section aria-labelledby="featured-tutorials" className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <h2 id="featured-tutorials" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)] flex items-center gap-2">
                                    <BookOpen size={22} className="text-[#193D35]" /> Featured Developer Tutorials &amp; Tech Guides
                                </h2>
                                <p className="text-xs sm:text-sm text-[var(--foreground-muted)]">
                                    Read in-depth step-by-step guides, code examples, and practice companion quizzes for modern web and mobile stacks:
                                </p>
                            </div>
                            <Link to="/blog" className="text-xs font-bold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0">
                                Browse All Guides <ArrowRight size={13} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[
                                {
                                    title: 'HTML Tutorial for Beginners',
                                    slug: 'html-tutorial-for-beginners',
                                    summary: 'Learn semantic HTML5 elements, page structure, forms, SEO fundamentals, and best practices for modern web development.',
                                    tech: 'HTML'
                                },
                                {
                                    title: 'CSS Basics & Modern Layouts',
                                    slug: 'css-basics-beginners-guide',
                                    summary: 'Master selectors, the CSS box model, Flexbox alignment, CSS Grid layouts, and responsive media queries.',
                                    tech: 'CSS'
                                },
                                {
                                    title: 'JavaScript Fundamentals & DOM Guide',
                                    slug: 'javascript-fundamentals-beginners-guide',
                                    summary: 'Understand JavaScript variables, data types, ES6 arrow functions, array methods, and event-driven DOM scripting.',
                                    tech: 'JavaScript'
                                },
                                {
                                    title: 'PHP Programming for Beginners',
                                    slug: 'php-programming-beginners-guide',
                                    summary: 'Build server-side web applications with PHP syntax, superglobals, form validation, and relational database connectivity.',
                                    tech: 'PHP'
                                },
                                {
                                    title: 'Laravel Basics & MVC Architecture',
                                    slug: 'laravel-basics-mvc-architecture',
                                    summary: 'Explore Laravel routing, Blade templating, Eloquent ORM models, middleware, and full-stack MVC application flow.',
                                    tech: 'Laravel'
                                },
                                {
                                    title: 'Flutter & Dart Mobile App Development',
                                    slug: 'flutter-dart-mobile-app-development',
                                    summary: 'Create cross-platform mobile apps for Android and iOS using Dart object-oriented programming and reactive Flutter widgets.',
                                    tech: 'Flutter & Dart'
                                },
                            ].map((article) => (
                                <Link
                                    key={article.slug}
                                    to={`/blog/${article.slug}`}
                                    className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] transition-all flex flex-col justify-between group shadow-xs hover:shadow-md"
                                >
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-[11px] font-bold text-[#193D35] dark:text-emerald-400">
                                            <span>{article.tech}</span>
                                            <span className="text-[var(--foreground-muted)] font-normal group-hover:text-[#193D35] dark:group-hover:text-emerald-400 transition-colors">Read Guide →</span>
                                        </div>
                                        <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-[#193D35] transition-colors leading-snug">
                                            {article.title}
                                        </h3>
                                        <p className="text-xs text-[var(--foreground-muted)] line-clamp-2 leading-relaxed">
                                            {article.summary}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                        <div className="pt-2 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                <h3 className="text-base sm:text-lg font-display font-bold text-[var(--foreground)]">
                                    Interview Preparation &amp; Technical Concept Guides
                                </h3>
                                <span className="text-[11px] font-semibold text-[var(--foreground-muted)]">
                                    Structured references with tables, code examples &amp; Q&amp;As
                                </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                                {[
                                    {
                                        title: 'HTML Interview Questions & Answers',
                                        slug: 'html-interview-questions-and-answers',
                                        summary: 'Standards Mode, semantic landmarks, script async vs. defer, and accessible HTML5 form rules.',
                                        tech: 'HTML'
                                    },
                                    {
                                        title: 'JavaScript Programming Concepts',
                                        slug: 'javascript-programming-concepts',
                                        summary: 'Lexical scope, closures, prototypes, and Event Loop microtask vs. macrotask ordering.',
                                        tech: 'JavaScript'
                                    },
                                    {
                                        title: 'PHP Fundamentals Explained',
                                        slug: 'php-fundamentals-explained',
                                        summary: 'PHP 8 strict typing, match expressions, OOP traits, PSR-4 autoloading, and PDO security.',
                                        tech: 'PHP'
                                    },
                                    {
                                        title: 'Laravel Interview Preparation',
                                        slug: 'laravel-interview-preparation',
                                        summary: 'Request lifecycle, Service Container DI, Eloquent eager loading, middleware, and Policies.',
                                        tech: 'Laravel'
                                    },
                                    {
                                        title: 'MySQL Practice Questions',
                                        slug: 'mysql-practice-questions-guide',
                                        summary: 'JOIN queries, GROUP BY vs. HAVING, window functions, composite indexes, and InnoDB transactions.',
                                        tech: 'MySQL'
                                    },
                                    {
                                        title: 'C# Programming Fundamentals',
                                        slug: 'csharp-programming-fundamentals',
                                        summary: 'Value vs. reference types, OOP interfaces, generic collections, deferred LINQ, and disposal.',
                                        tech: 'C#'
                                    },
                                    {
                                        title: 'Flutter & Dart Learning Resources',
                                        slug: 'flutter-dart-learning-resources',
                                        summary: 'Sound null safety, Flutter layout constraints, widget lifecycle, and async Futures/Streams.',
                                        tech: 'Flutter & Dart'
                                    }
                                ].map((guide) => (
                                    <Link
                                        key={guide.slug}
                                        to={`/blog/${guide.slug}`}
                                        className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] transition-all flex flex-col justify-between group shadow-2xs hover:shadow-sm"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex items-center justify-between text-[11px] font-bold text-[#193D35] dark:text-emerald-400">
                                                <span>{guide.tech}</span>
                                                <span className="text-[var(--foreground-muted)] font-normal group-hover:text-[#193D35] dark:group-hover:text-emerald-400 transition-colors">Study →</span>
                                            </div>
                                            <h4 className="text-xs sm:text-sm font-bold text-[var(--foreground)] group-hover:text-[#193D35] dark:group-hover:text-emerald-400 transition-colors leading-snug">
                                                {guide.title}
                                            </h4>
                                            <p className="text-[11px] text-[var(--foreground-muted)] line-clamp-2 leading-relaxed">
                                                {guide.summary}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Section 6: Popular Programming Questions & Direct Answers (AEO Hub Preview) */}
                    <section aria-labelledby="popular-programming-questions" className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <h2 id="popular-programming-questions" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)] flex items-center gap-2">
                                    <Code2 size={22} className="text-[#193D35]" /> Popular Programming Questions &amp; Direct Answers
                                </h2>
                                <p className="text-xs sm:text-sm text-[var(--foreground-muted)]">
                                    Get fast, accurate direct answers with code examples for HTML, CSS, JavaScript, PHP, Laravel, MySQL, C#, and interview preparation:
                                </p>
                            </div>
                            <Link to="/questions" className="text-xs font-bold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0">
                                Explore All Q&amp;A Guides <ArrowRight size={13} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {AEO_QUESTIONS.slice(0, 6).map((item) => (
                                <Link
                                    key={item.slug}
                                    to={`/questions/${item.slug}`}
                                    className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] dark:hover:border-emerald-400 transition-all flex flex-col justify-between gap-2.5 group shadow-xs hover:shadow-md"
                                >
                                    <div className="space-y-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#193D35] dark:text-emerald-400">
                                            {item.track}
                                        </span>
                                        <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-[#193D35] dark:group-hover:text-emerald-400 transition-colors leading-snug">
                                            {item.question}
                                        </h3>
                                        <p className="text-xs text-[var(--foreground-muted)] line-clamp-2 leading-relaxed">
                                            {item.directAnswer}
                                        </p>
                                    </div>
                                    <span className="text-[11px] font-bold text-[#193D35] dark:text-emerald-400">
                                        Read direct answer →
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* Section 7: Homepage Frequently Asked Questions (Conversational & Voice Search) */}
                    <FaqSection
                        id="homepage-faq"
                        title="Frequently Asked Questions About Hangbug"
                        subtitle="Direct answers about practicing programming quizzes online, coding games, cross-platform sync, and score-based certificates."
                        faqs={PAGE_FAQS.home}
                        footerLink={{ label: 'Browse All Q&A Guides', to: '/questions' }}
                    />
                </div>
            </main>

            {/* Footer at Bottom */}
            <Footer />
        </div>
    );
}
