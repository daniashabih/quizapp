import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    HelpCircle,
    Search,
    X,
    ArrowRight,
    Clock,
    Sparkles,
    BookOpen,
    Code2,
    Gamepad2,
    MessageSquareText
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FaqSection from '../../components/FaqSection';
import MonetagAdSpace from '../../components/MonetagAdSpace';
import usePageSeo from '../../hooks/usePageSeo';
import { QUESTIONS_HUB_TITLE } from '../../config/seoPagesConfig';
import { AEO_TRACKS, AEO_QUESTIONS, PAGE_FAQS } from '../../services/aeoContent';

const TRACK_BADGE_STYLES = {
    HTML: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
    CSS: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25',
    JavaScript: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 border-yellow-500/25',
    'React.js': 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25',
    'PHP & Laravel': 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
    MySQL: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25',
    MongoDB: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    Python: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25',
    'Flutter & Dart': 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25',
    'Node.js': 'bg-lime-500/10 text-lime-700 dark:text-lime-300 border-lime-500/25',
    'C#': 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25',
    'Coding Practice': 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
};

export default function QuestionsHub() {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTrack = searchParams.get('track') || 'all';
    const searchQuery = searchParams.get('q') || '';

    usePageSeo({
        title: QUESTIONS_HUB_TITLE,
        description: 'Direct answers, code examples, and free interactive quizzes for HTML, CSS, JavaScript, React, PHP, Laravel, MySQL, MongoDB, Python, Dart, Node.js, and C#.',
        canonicalPath: '/questions',
        schemaType: 'WebPage',
        breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Programming Q&A', path: '/questions' }
        ],
        itemList: {
            name: 'Hangbug Programming Questions & Direct Answers',
            description: 'Question-based developer resources covering HTML, CSS, JavaScript, React, PHP, Laravel, MySQL, MongoDB, Python, Flutter & Dart, Node.js, C#, and interview practice.',
            items: AEO_QUESTIONS.map(q => ({
                name: q.question,
                url: `/questions/${q.slug}`,
                description: q.directAnswer
            }))
        }
    });

    const filteredQuestions = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return AEO_QUESTIONS.filter(item => {
            if (activeTrack !== 'all' && item.trackId !== activeTrack) {
                return false;
            }
            if (!q) return true;
            const haystack = [
                item.question,
                item.directAnswer,
                item.track,
                ...(item.keywords || []),
                ...(item.voiceQueries || [])
            ].join(' ').toLowerCase();
            return haystack.includes(q);
        });
    }, [activeTrack, searchQuery]);

    const handleTrackChange = (trackId) => {
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            if (trackId === 'all') next.delete('track');
            else next.set('track', trackId);
            return next;
        });
    };

    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            if (val.trim()) next.set('q', val);
            else next.delete('q');
            return next;
        });
    };

    const clearSearch = () => {
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.delete('q');
            return next;
        });
    };

    return (
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col transition-colors duration-300">
            <Navbar />

            <main className="flex-1 pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-10" data-adsense-content={filteredQuestions.length > 0 ? 'published' : undefined}>
                {/* Breadcrumb */}
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground-muted)]">
                    <Link to="/" className="hover:text-[#193D35] dark:hover:text-emerald-400 transition-colors">Home</Link>
                    <span>/</span>
                    <span className="text-[var(--foreground)]">Programming Q&amp;A</span>
                </nav>

                {/* Hero */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#193D35]/15 via-[var(--card-bg)] to-[var(--muted-bg)] border border-[var(--card-border)] p-7 sm:p-10 shadow-sm space-y-5">
                    <div className="max-w-3xl space-y-3">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#F3E5C5] text-[#193D35] border border-[#E2D0A6]">
                            <MessageSquareText size={14} aria-hidden="true" />
                            <span>Direct-Answer Developer Reference</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight text-[var(--foreground)] leading-tight">
                            Programming Questions &amp; Direct Answers
                        </h1>
                        <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                            Clear, accurate direct answers, side-by-side comparison tables, and practical code snippets across HTML, CSS, JavaScript, React, PHP, Laravel, MySQL, MongoDB, Python, Flutter &amp; Dart, Node.js, C#, and coding interview preparation.
                        </p>
                    </div>

                    {/* Search Bar */}
                    <div className="max-w-xl">
                        <div className="relative">
                            <Search size={17} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)]" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={handleSearchChange}
                                aria-label="Search programming questions"
                                placeholder="Search questions (e.g. Flexbox, closures, SQL JOIN, C# arrays)..."
                                className="w-full pl-11 pr-10 py-3 rounded-2xl bg-[var(--input-bg)] border border-[var(--input-border)] text-sm text-[var(--foreground)] placeholder-[var(--foreground-muted)] focus:outline-none focus:border-[#193D35] focus:ring-2 focus:ring-[#193D35]/20 transition-all"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    aria-label="Clear question search"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Track Filter Pills */}
                    <div className="flex flex-wrap items-center gap-2 pt-1" role="tablist" aria-label="Filter questions by technology track">
                        {AEO_TRACKS.map(track => {
                            const count = track.id === 'all'
                                ? AEO_QUESTIONS.length
                                : AEO_QUESTIONS.filter(q => q.trackId === track.id).length;
                            const isSelected = activeTrack === track.id;
                            return (
                                <button
                                    key={track.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => handleTrackChange(track.id)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                                        isSelected
                                            ? 'bg-[#193D35] text-white border-[#193D35] shadow-xs'
                                            : 'bg-[var(--card-bg)] text-[var(--foreground-muted)] border-[var(--card-border)] hover:text-[var(--foreground)] hover:border-[#193D35]/40'
                                    }`}
                                >
                                    <span>{track.label}</span>
                                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${isSelected ? 'bg-white/20 text-white' : 'bg-[var(--muted-bg)]'}`}>
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Questions Grid */}
                <section aria-labelledby="questions-list-heading" className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <h2 id="questions-list-heading" className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)]">
                            {activeTrack === 'all'
                                ? 'All Direct-Answer Guides'
                                : `${AEO_TRACKS.find(t => t.id === activeTrack)?.label || 'Topic'} Questions`}
                        </h2>
                        <span className="text-xs font-semibold text-[var(--foreground-muted)]">
                            {filteredQuestions.length} {filteredQuestions.length === 1 ? 'answer' : 'answers'}
                        </span>
                    </div>

                    {filteredQuestions.length === 0 ? (
                        <div className="p-8 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] text-center space-y-3">
                            <HelpCircle size={28} className="mx-auto text-[var(--foreground-muted)]" />
                            <p className="text-sm font-bold text-[var(--foreground)]">No matching programming questions found</p>
                            <p className="text-xs text-[var(--foreground-muted)]">
                                Try searching for HTML, Flexbox, closures, Laravel MVC, SQL JOIN, or C# arrays.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    handleTrackChange('all');
                                    clearSearch();
                                }}
                                className="btn-secondary text-xs py-2 px-4 rounded-xl cursor-pointer"
                            >
                                Reset Filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {filteredQuestions.map(item => (
                                <article
                                    key={item.slug}
                                    className="group relative flex flex-col justify-between rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] dark:hover:border-emerald-400 p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all"
                                >
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${TRACK_BADGE_STYLES[item.track] || 'bg-[#193D35]/10 text-[#193D35] border-[#193D35]/20'}`}>
                                                {item.track}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--foreground-muted)]">
                                                <Clock size={12} aria-hidden="true" />
                                                {item.readingTimeMinutes || 4} min
                                            </span>
                                        </div>

                                        <h3 className="text-base sm:text-lg font-display font-extrabold text-[var(--foreground)] group-hover:text-[#193D35] dark:group-hover:text-emerald-400 transition-colors leading-snug">
                                            <Link to={`/questions/${item.slug}`} className="after:absolute after:inset-0">
                                                {item.question}
                                            </Link>
                                        </h3>

                                        <p className="text-xs sm:text-[13px] text-[var(--foreground-muted)] leading-relaxed line-clamp-3">
                                            {item.directAnswer}
                                        </p>
                                    </div>

                                    <div className="pt-4 mt-4 border-t border-[var(--card-border)] flex items-center justify-between text-xs font-bold text-[#193D35] dark:text-emerald-400">
                                        <span>Read direct answer &amp; example</span>
                                        <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* Bridge to Quizzes, Games & Tutorials */}
                <section className="rounded-3xl bg-[#193D35] text-[#FCFAF4] p-6 sm:p-8 shadow-md space-y-4">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F3E5C5]">
                        <Sparkles size={14} aria-hidden="true" />
                        <span>Turn Reading Into Active Practice</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-display font-extrabold">
                        Test Your Knowledge With Interactive Quizzes &amp; Coding Games
                    </h2>
                    <p className="text-xs sm:text-sm text-[#E2ECE8] max-w-2xl leading-relaxed">
                        Reading concise answers builds conceptual clarity—applying them in Hangbug MCQ sessions, debugging games, and output-prediction challenges locks them in for interviews and production work.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-1">
                        <Link
                            to="/technologies"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3E5C5] text-[#193D35] font-bold text-xs hover:bg-white transition-colors"
                        >
                            <Code2 size={14} aria-hidden="true" /> Browse Technology Quizzes
                        </Link>
                        <Link
                            to="/games"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-xs hover:bg-white/20 transition-colors"
                        >
                            <Gamepad2 size={14} aria-hidden="true" /> Play Coding Games
                        </Link>
                        <Link
                            to="/blog"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-xs hover:bg-white/20 transition-colors"
                        >
                            <BookOpen size={14} aria-hidden="true" /> Read Full Tutorials
                        </Link>
                    </div>
                </section>

                {/* Dedicated Monetag / AdSense Ad Space */}
                <MonetagAdSpace slot="questions-hub" />

                {/* Questions Hub FAQ */}
                <FaqSection
                    id="questions-hub-faq"
                    title="About Hangbug Programming Q&A Guides"
                    subtitle="How our direct-answer pages connect to Hangbug technology quiz tracks and interactive coding practice."
                    faqs={PAGE_FAQS.questions}
                />
            </main>

            <Footer />
        </div>
    );
}
