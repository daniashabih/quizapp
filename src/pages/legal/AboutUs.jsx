import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Sparkles,
    Code2,
    Award,
    Target,
    Gamepad2,
    BarChart3,
    CheckCircle2,
    BookOpen,
    ArrowRight,
    ArrowLeft
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import BrandLogo from '../../components/BrandLogo';
import usePageSeo from '../../hooks/usePageSeo';
import { BRAND_KNOWLEDGE, OFFICIAL_BRAND_DESCRIPTION } from '../../config/brandEntity';
import { SEO_PAGES_CONFIG } from '../../config/seoPagesConfig';

const ABOUT_FAQS = [
    {
        question: 'What is HANGBUG?',
        answer: OFFICIAL_BRAND_DESCRIPTION
    },
    {
        question: 'What programming technologies can learners practice on Hangbug?',
        answer: 'Hangbug provides 32 active quiz tracks, topic-based tutorials, 33 direct-answer Q&A guides, and 20 interactive coding and typing games across frontend (HTML, CSS, JavaScript, TypeScript, React, Next.js, Angular, Vue.js, Tailwind CSS, Bootstrap, Material UI), backend & databases (PHP, Laravel, Python, Django, WordPress, Node.js & Express, SQL, MySQL, SQL Server, MongoDB), mobile (Flutter & Dart), cloud & DevOps (Azure, Docker, Git, GitHub, Agile & DevOps), analytics (Excel, Power BI, SEO), Programming Fundamentals, and C# coding challenges.'
    },
    {
        question: 'How do Hangbug score-based certificates work?',
        answer: 'Where certificates are currently enabled for a published technology track, learners who score at or above the configured passing threshold (80% by default) unlock a downloadable completion certificate with a unique verification ID (HB-CERT-XXXXXX) and public lookup link. Certificates document platform quiz completion and are not accredited academic degrees.'
    },
    {
        question: 'Is Hangbug available on both web and mobile?',
        answer: 'Yes. Hangbug is available on the web at https://www.hangbug.com/ and on Android via the official Hangbug Flutter mobile app (com.hangbug.app, v1.3.3), with synchronized accounts, saved quiz sessions, and scores.'
    }
];

const ANDROID_PLATFORM = Array.isArray(BRAND_KNOWLEDGE.platforms)
    ? BRAND_KNOWLEDGE.platforms.find(p => p.packageId === 'com.hangbug.app')
    : BRAND_KNOWLEDGE.platforms?.android;
const ANDROID_APP_VERSION = ANDROID_PLATFORM?.version || '1.3.3';
const LAST_UPDATED_ISO = BRAND_KNOWLEDGE.lastUpdated || '2026-12-11';
const LAST_UPDATED_LABEL = 'December 11, 2026';

export default function AboutUs() {
    usePageSeo({
        title: SEO_PAGES_CONFIG.about.title,
        description: SEO_PAGES_CONFIG.about.description,
        canonicalPath: '/about',
        schemaType: 'WebPage',
        faqs: ABOUT_FAQS,
        dateModified: LAST_UPDATED_ISO,
        breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'About Us', path: '/about' }
        ]
    });

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col transition-colors duration-300">
            <Navbar />

            <main id="main-content" className="flex-1 pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
                {/* Back Link */}
                <div className="mb-6">
                    <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--foreground-muted)] hover:text-[#193D35] transition-colors">
                        <ArrowLeft size={14} /> Back to Home
                    </Link>
                </div>

                {/* Hero Header */}
                <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-5 sm:p-12 mb-10 shadow-sm text-center relative overflow-hidden">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3E5C5] text-[#193D35] text-xs font-bold border border-[#E2D0A6] mb-4">
                        <Sparkles size={14} /> Official Platform Overview
                    </div>
                    <h1 className="text-2xl xs:text-3xl sm:text-5xl font-display font-extrabold text-[var(--foreground)] tracking-tight mb-4 max-w-3xl mx-auto leading-tight">
                        About Hangbug: <span className="text-[#193D35]">Interactive Coding Quizzes, Games &amp; Skill Practice</span>
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--foreground-muted)] max-w-2xl mx-auto leading-relaxed">
                        {OFFICIAL_BRAND_DESCRIPTION}
                    </p>
                </div>

                {/* Section 1: What is Hangbug? */}
                <section aria-labelledby="what-is-hangbug" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-5 sm:p-10 mb-10 space-y-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 id="what-is-hangbug" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                            What is Hangbug?
                        </h2>
                        <span className="text-[11px] font-semibold text-[var(--foreground-muted)]">
                            Last updated: <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed break-words">
                        {OFFICIAL_BRAND_DESCRIPTION}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                        {BRAND_KNOWLEDGE.disambiguation}
                    </p>

                    {/* Structured Entity Fact Sheet for Learners & Search Systems */}
                    <div className="overflow-x-auto rounded-2xl border border-[var(--card-border)]">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead className="bg-[var(--muted-bg)]/70">
                                <tr>
                                    <th className="px-4 py-2.5 font-bold text-[var(--foreground)] border-b border-[var(--card-border)] w-44">Platform Attribute</th>
                                    <th className="px-4 py-2.5 font-bold text-[var(--foreground)] border-b border-[var(--card-border)]">Official Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--card-border)]/70 text-[var(--foreground-muted)]">
                                <tr>
                                    <th scope="row" className="px-4 py-2.5 font-semibold text-[var(--foreground)]">Brand</th>
                                    <td className="px-4 py-2.5">HANGBUG (Hangbug)</td>
                                </tr>
                                <tr>
                                    <th scope="row" className="px-4 py-2.5 font-semibold text-[var(--foreground)]">Category</th>
                                    <td className="px-4 py-2.5">Programming Education and Coding Practice Platform</td>
                                </tr>
                                <tr>
                                    <th scope="row" className="px-4 py-2.5 font-semibold text-[var(--foreground)]">Official Website</th>
                                    <td className="px-4 py-2.5"><a href="https://www.hangbug.com/" className="text-[#193D35] dark:text-emerald-400 font-semibold underline">https://www.hangbug.com/</a></td>
                                </tr>
                                <tr>
                                    <th scope="row" className="px-4 py-2.5 font-semibold text-[var(--foreground)]">Core Capabilities</th>
                                    <td className="px-4 py-2.5">Programming quizzes, technology knowledge testing, coding practice, programming learning guides, interactive coding games, quiz-based skill assessment, and score-based certificates where currently supported</td>
                                </tr>
                                <tr>
                                    <th scope="row" className="px-4 py-2.5 font-semibold text-[var(--foreground)]">Supported Platforms</th>
                                    <td className="px-4 py-2.5">Web (<a href="https://www.hangbug.com/" className="underline">hangbug.com</a>) and Android mobile app (<code className="font-mono text-[11px]">com.hangbug.app</code>, v{ANDROID_APP_VERSION})</td>
                                </tr>
                                <tr>
                                    <th scope="row" className="px-4 py-2.5 font-semibold text-[var(--foreground)]">Editorial &amp; Policies</th>
                                    <td className="px-4 py-2.5">
                                        <Link to="/editorial-guidelines" className="text-[#193D35] dark:text-emerald-400 font-semibold underline">Editorial Guidelines</Link> ·{' '}
                                        <Link to="/privacy-policy" className="underline">Privacy Policy</Link> ·{' '}
                                        <Link to="/terms" className="underline">Terms of Service</Link>
                                    </td>
                                </tr>
                                <tr>
                                    <th scope="row" className="px-4 py-2.5 font-semibold text-[var(--foreground)]">Machine-Readable Facts</th>
                                    <td className="px-4 py-2.5">
                                        <a href="/brand-facts.json" className="text-[#193D35] dark:text-emerald-400 font-semibold underline">brand-facts.json</a> ·{' '}
                                        <a href="/llms.txt" className="underline">llms.txt</a> ·{' '}
                                        <a href="/llms-full.txt" className="underline">llms-full.txt</a>
                                    </td>
                                </tr>
                                <tr>
                                    <th scope="row" className="px-4 py-2.5 font-semibold text-[var(--foreground)]">Support Contact</th>
                                    <td className="px-4 py-2.5"><a href="mailto:support@hangbug.com" className="text-[#193D35] dark:text-emerald-400 font-semibold underline">support@hangbug.com</a> · <Link to="/contact" className="underline">Contact Page</Link></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Pillars Grid */}
                <section aria-labelledby="core-platform-pillars" className="mb-12">
                    <h2 id="core-platform-pillars" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)] mb-6 text-center">
                        Core Platform Pillars
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6 space-y-3">
                            <div className="w-10 h-10 rounded-xl bg-[#193D35] text-[#FCFAF4] flex items-center justify-center font-bold">
                                <Code2 size={20} />
                            </div>
                            <h3 className="text-base font-display font-bold text-[var(--foreground)]">Interactive MCQ Tech Quizzes</h3>
                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                Practice multi-session multiple-choice quizzes across web development, backend programming, databases, and mobile technologies with instant answer feedback.
                            </p>
                        </div>

                        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6 space-y-3">
                            <div className="w-10 h-10 rounded-xl bg-[#193D35] text-[#FCFAF4] flex items-center justify-center font-bold">
                                <Gamepad2 size={20} />
                            </div>
                            <h3 className="text-base font-display font-bold text-[var(--foreground)]">Coding &amp; Typing Games</h3>
                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                Sharpen logic and keyboard speed with browser-based coding puzzles, syntax bug-finding challenges, output predictors, SQL query challenges, and developer typing drills.
                            </p>
                        </div>

                        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-6 space-y-3">
                            <div className="w-10 h-10 rounded-xl bg-[#193D35] text-[#FCFAF4] flex items-center justify-center font-bold">
                                <Award size={20} />
                            </div>
                            <h3 className="text-base font-display font-bold text-[var(--foreground)]">Score-Based Certificates</h3>
                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                Score 80% or higher on technology quiz assessments to unlock score-based completion certificates with unique verification IDs, QR codes, and LinkedIn sharing.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section 2: How Hangbug Works */}
                <section aria-labelledby="how-hangbug-works" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-10 mb-10 space-y-6 shadow-xs">
                    <div>
                        <h2 id="how-hangbug-works" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                            How Hangbug Works
                        </h2>
                        <p className="text-xs sm:text-sm text-[var(--foreground-muted)] mt-1">
                            Hangbug combines structured quiz sessions, interactive games, and performance tracking into a straightforward learning workflow:
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-5 rounded-2xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] space-y-2">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#193D35]">
                                <BookOpen size={15} /> Step 1 · Select a Technology Track
                            </div>
                            <h3 className="text-sm font-display font-bold text-[var(--foreground)]">Choose Your Topic &amp; Session</h3>
                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                Browse the <Link to="/technologies" className="text-[#193D35] font-semibold underline">Technologies directory</Link> and pick a programming language or framework. You can practice individual sessions or take a complete track assessment.
                            </p>
                        </div>

                        <div className="p-5 rounded-2xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] space-y-2">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#193D35]">
                                <CheckCircle2 size={15} /> Step 2 · Practice Interactive MCQ Quizzes
                            </div>
                            <h3 className="text-sm font-display font-bold text-[var(--foreground)]">Answer Questions &amp; Save Progress</h3>
                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                Answer multiple-choice questions with instant verification. Logged-in users can save in-progress quiz attempts and resume from where they left off on web or mobile.
                            </p>
                        </div>

                        <div className="p-5 rounded-2xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] space-y-2">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#193D35]">
                                <BarChart3 size={15} /> Step 3 · Track Performance &amp; Progress
                            </div>
                            <h3 className="text-sm font-display font-bold text-[var(--foreground)]">Review Accuracy &amp; Leaderboard Rank</h3>
                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                View detailed score breakdowns, accuracy percentages, completed quiz history, XP points, and rankings on the <Link to="/leaderboard" className="text-[#193D35] font-semibold underline">Global Leaderboard</Link>.
                            </p>
                        </div>

                        <div className="p-5 rounded-2xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] space-y-2">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#193D35]">
                                <Award size={15} /> Step 4 · Earn &amp; Share Certificates
                            </div>
                            <h3 className="text-sm font-display font-bold text-[var(--foreground)]">Download PDF or Share on LinkedIn</h3>
                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                Passing a quiz assessment with a score of 80% or above generates a score-based completion certificate that you can download or share on LinkedIn.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section 3: Technology Quiz Categories */}
                <section aria-labelledby="technology-quiz-categories" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-10 mb-10 space-y-5 shadow-xs">
                    <div>
                        <h2 id="technology-quiz-categories" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                            Available Technology Quiz Categories &amp; Topic Resources
                        </h2>
                        <p className="text-xs sm:text-sm text-[var(--foreground-muted)] mt-1 leading-relaxed">
                            The quiz catalog publishes only categories with live questions ({BRAND_KNOWLEDGE.quizFunctionality.activePublishedTracksCount} active tracks). Subjects without standalone MCQ tracks yet (such as CSS, Flutter, and C#) are supported via published tutorials, Q&amp;A guides, and interactive coding games.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {BRAND_KNOWLEDGE.topicResources.map((topic) => (
                            <div key={topic.id} className="p-4 rounded-2xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] space-y-2">
                                <h3 className="text-sm font-display font-bold text-[var(--foreground)]">{topic.title}</h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">{topic.summary}</p>
                                <p className="text-[11px] font-semibold text-[#193D35] dark:text-emerald-400">{topic.availability}</p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {(topic.links || []).slice(0, 3).map((link) => (
                                        <Link
                                            key={link.to}
                                            to={link.to}
                                            className="text-[11px] font-semibold text-[#193D35] dark:text-emerald-300 underline"
                                        >
                                            {link.label}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link to="/technologies" className="btn-primary inline-flex items-center gap-2 text-xs py-2.5 px-4 rounded-xl">
                            View available quiz tracks <ArrowRight size={14} />
                        </Link>
                        <Link to="/blog" className="btn-secondary inline-flex items-center gap-2 text-xs py-2.5 px-4 rounded-xl">
                            Topic-Based Guides
                        </Link>
                        <Link to="/questions" className="btn-secondary inline-flex items-center gap-2 text-xs py-2.5 px-4 rounded-xl">
                            Programming Q&amp;A Hub
                        </Link>
                    </div>
                </section>

                {/* Section 4: Coding & Typing Games + Score-Based Certificates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                    <section aria-labelledby="coding-and-typing-games" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 space-y-3 shadow-xs">
                        <h2 id="coding-and-typing-games" className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)]">
                            Coding and Typing Games
                        </h2>
                        <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                            In addition to MCQ quizzes, the <Link to="/games" className="text-[#193D35] font-semibold underline">Hangbug Games Hub</Link> features interactive browser games designed for developers and students:
                        </p>
                        <ul className="space-y-1.5 text-xs text-[var(--foreground-muted)]">
                            <li>• <strong>Coding Games:</strong> Code Puzzle, Find the Bug, Output Predictor, Code Scramble, Missing Code, Logic Builder, SQL Challenge, and Coding Memory Match.</li>
                            <li>• <strong>Typing Games:</strong> Speed Typing, Code Typing, 60-Second Challenge, Error-Free Typing, Syntax Typing, and Word Rain with live WPM and accuracy metrics.</li>
                        </ul>
                    </section>

                    <section aria-labelledby="score-based-certificates" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 space-y-3 shadow-xs">
                        <h2 id="score-based-certificates" className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)]">
                            Score-Based Certificates &amp; LinkedIn Sharing
                        </h2>
                        <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                            Learners who complete a technology quiz with a score of <strong>80% or higher</strong> earn a Hangbug Certificate of Completion containing their name, technology category, score percentage, issue date, and verification ID.
                        </p>
                        <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                            Certificates can be verified online at <Link to="/certificate/view" rel="nofollow" className="text-[#193D35] font-semibold underline">/certificate/view</Link> and shared directly on LinkedIn. Hangbug certificates represent platform-based quiz completion and self-assessment achievements.
                        </p>
                    </section>
                </div>

                {/* Section 5: Student and Developer Learning Benefits & Getting Started */}
                <section aria-labelledby="learning-benefits" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-10 mb-12 flex flex-col md:flex-row items-center gap-8 shadow-xs">
                    <div className="flex-1 space-y-3">
                        <h2 id="learning-benefits" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                            Student &amp; Developer Learning Benefits — How to Get Started
                        </h2>
                        <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                            Active self-assessment helps computer science students and software developers identify knowledge gaps, reinforce syntax memory, and prepare for technical interviews. Getting started on Hangbug is free: explore the public <Link to="/technologies" className="text-[#193D35] font-semibold underline">technology quiz tracks</Link>, <Link to="/games" className="text-[#193D35] font-semibold underline">coding games</Link>, <Link to="/blog" className="text-[#193D35] font-semibold underline">developer tutorials and study guides</Link>, or <Link to="/questions" className="text-[#193D35] font-semibold underline">Programming Q&amp;A direct answers</Link>, or create an account to save quiz progress, track your history, and earn score-based certificates.
                        </p>
                    </div>
                    <div className="shrink-0 flex flex-col items-center gap-3">
                        <BrandLogo size="lg" />
                        <div className="flex flex-wrap items-center justify-center gap-2">
                            <Link to="/technologies" className="btn-primary text-xs py-2.5 px-5 rounded-xl">
                                Explore Technologies <ArrowRight size={14} />
                            </Link>
                            <Link to="/games" className="btn-secondary text-xs py-2.5 px-4 rounded-xl">
                                Play Games
                            </Link>
                        </div>
                    </div>
                </section>
                {/* Section 6: Frequently Asked Questions */}
                <section aria-labelledby="about-faqs" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-10 mb-12 space-y-5 shadow-xs">
                    <h2 id="about-faqs" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                        Frequently Asked Questions About Hangbug
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {ABOUT_FAQS.map((item) => (
                            <div key={item.question} className="p-4 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] space-y-1.5">
                                <h3 className="text-xs sm:text-sm font-bold text-[var(--foreground)]">{item.question}</h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">{item.answer}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
