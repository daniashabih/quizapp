import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
    Code2, ArrowRight, Search, Sparkles, BookOpen,
    Loader2, X, Play, Hash, CheckCircle2, Layers, Check,
    ListChecks, Zap, AlertCircle, RefreshCw, Clock, Trash2, BookmarkCheck, PlayCircle
} from 'lucide-react';
import { toast } from '../../services/notificationService';
import { dialog } from '../../services/dialogService';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FaqSection from '../../components/FaqSection';
import MonetagAdSpace from '../../components/MonetagAdSpace';
import usePageSeo from '../../hooks/usePageSeo';
import { PAGE_FAQS } from '../../services/aeoContent';
import {
    SEO_PAGES_CONFIG,
    TECHNOLOGY_SEO_SLUGS,
    getTechnologySeoBySlug
} from '../../config/seoPagesConfig';
import { hasPublishedCategory } from '../../utils/categoryAvailability';
import { useAuth } from '../../context/AuthContext';
import attemptService from '../../services/attemptService';
import TechLogo from '../../components/TechLogo';
import { trackTechnologyView } from '../../utils/analytics';

const DOMAIN_FILTERS = [
    { id: 'all', label: 'All Tracks' },
    { id: 'frontend', label: 'Frontend & Web' },
    { id: 'backend', label: 'Backend & APIs' },
    { id: 'databases', label: 'Databases' },
    { id: 'mobile', label: 'Mobile' },
    { id: 'cloud', label: 'Cloud & DevOps' },
    { id: 'analytics', label: 'Data & Analytics' }
];

function classifyTechnologyDomain(cat) {
    const text = `${cat?.name || ''} ${cat?.slug || ''}`.toLowerCase();
    if (/html|css|react|material|angular|vue|next|tailwind|bootstrap|seo|javascript|typescript/.test(text) && !/node|express|php|laravel/.test(text)) {
        return 'frontend';
    }
    if (/sql|mysql|mongo|postgres|database/.test(text) && !/php|laravel/.test(text)) {
        return 'databases';
    }
    if (/flutter|dart|android|ios|mobile/.test(text)) {
        return 'mobile';
    }
    if (/azure|aws|docker|devops|agile|git|cloud/.test(text)) {
        return 'cloud';
    }
    if (/excel|power bi|powerbi|analytics|data/.test(text)) {
        return 'analytics';
    }
    return 'backend';
}

function matchesTechnologyDomain(cat, domainId) {
    if (domainId === 'all') return true;
    if (classifyTechnologyDomain(cat) === domainId) return true;
    const text = `${cat?.name || ''} ${cat?.slug || ''}`.toLowerCase();
    const isCombined = /,|&|\band\b/.test(text);
    if (!isCombined) return false;
    if (domainId === 'mobile') return /flutter|dart|android|ios|mobile/.test(text);
    if (domainId === 'cloud') return /azure|aws|docker|devops|agile|git|cloud/.test(text);
    if (domainId === 'databases') return /sql|mysql|mongo|postgres|database/.test(text);
    if (domainId === 'frontend') return /html|css|react|material|angular|vue|next|tailwind|bootstrap|seo|javascript|typescript/.test(text);
    if (domainId === 'backend') return /node|express|php|laravel|python|django|c#|csharp/.test(text);
    return false;
}

function formatTimeAgo(date) {
    if (!date) return 'Recently';
    const now = new Date();
    const past = new Date(date);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return past.toLocaleDateString();
}

export default function Technologies() {
    const navigate = useNavigate();
    const location = useLocation();
    const isDashboard = location.pathname.startsWith('/dashboard');
    const [categories, setCategories] = useState([]);

    const activeTechItems = (Array.isArray(categories) ? categories : [])
        .filter(c => c && c.isEnabled !== false && Number(c.questionCount || 0) > 0)
        .map(c => {
            const seoTrack = getTechnologySeoBySlug(c.slug || c.name);
            return {
                name: c.name,
                url: seoTrack ? seoTrack.path : '/technologies',
                description: `${c.name} programming quizzes (${c.questionCount} questions)`
            };
        });
    const technologyDescription = activeTechItems.length > 0
        ? `Browse published technology question banks on Hangbug, including ${activeTechItems.slice(0, 5).map(item => item.name).join(', ')}${activeTechItems.length > 5 ? ', and other available tracks' : ''}.`
        : 'Browse Hangbug technology tracks. Only tracks with published questions are presented as available quizzes.';

    usePageSeo({
        title: isDashboard
            ? 'Dashboard: Free Interactive Quizzes & Practice | Hangbug'
            : SEO_PAGES_CONFIG.technologies.title,
        description: isDashboard ? 'Practice your saved and available technology quiz tracks on Hangbug.' : technologyDescription,
        canonicalPath: isDashboard ? undefined : '/technologies',
        noindex: isDashboard,
        disableStructuredData: isDashboard,
        schemaType: 'WebPage',
        breadcrumbs: isDashboard ? undefined : [
            { name: 'Home', path: '/' },
            { name: 'Technologies', path: '/technologies' }
        ],
        itemList: !isDashboard && activeTechItems.length > 0 ? {
            name: 'Hangbug Technology Quiz Tracks',
            description: 'Interactive programming and web development MCQ quiz tracks on Hangbug.',
            items: activeTechItems
        } : null
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchParams] = useSearchParams();
    const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
    const [selectedDomain, setSelectedDomain] = useState('all');
    const autoStartedRef = useRef('');

    useEffect(() => {
        const qParam = searchParams.get('q');
        if (qParam !== null) {
            setSearchQuery(qParam);
        }
    }, [searchParams]);

    useEffect(() => {
        if (location.hash === '#quiz-tracks') {
            const el = document.getElementById('quiz-tracks');
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }, [location.hash, loading]);

    const { user } = useAuth();
    const [savedAttempts, setSavedAttempts] = useState([]);
    const [, setLoadingSaved] = useState(false);

    // Session Modal State
    const [selectedCatForSession, setSelectedCatForSession] = useState(null);
    const [sessionsList, setSessionsList] = useState([]);
    const [loadingSessions, setLoadingSessions] = useState(false);
    const [sessionsError, setSessionsError] = useState(null);
    const [chosenSession, setChosenSession] = useState(1);
    const [customSessionNo, setCustomSessionNo] = useState('');
    const [isCustomMode, setIsCustomMode] = useState(false);

    const fetchSavedAttempts = useCallback(async () => {
        if (!user) {
            setSavedAttempts([]);
            return;
        }
        setLoadingSaved(true);
        try {
            const res = await attemptService.getInProgressAttempts();
            if (res && res.success && Array.isArray(res.data)) {
                setSavedAttempts(res.data);
            } else if (Array.isArray(res)) {
                setSavedAttempts(res);
            }
        } catch (err) {
            console.debug('No in-progress attempts found or guest mode:', err);
        } finally {
            setLoadingSaved(false);
        }
    }, [user]);

    useEffect(() => {
        fetchSavedAttempts();
    }, [fetchSavedAttempts]);

    const handleResumeQuiz = (quiz) => {
        navigate('/quiz/start', {
            state: {
                attemptId: quiz.id,
                category: quiz.category || quiz.technology,
                session: quiz.session,
                resumeDirect: true
            }
        });
    };

    const handleDiscardSavedAttempt = async (quiz) => {
        const title = quiz.quizTitle || `${quiz.category || quiz.technology} (Session ${quiz.session})`;
        await dialog.confirmDelete({
            title: 'Discard Saved Progress?',
            message: 'Are you sure you want to discard your saved progress? This specific saved attempt will be permanently deleted.',
            itemName: title,
            confirmText: 'Discard Attempt',
            loadingText: 'Discarding...',
            permanent: true,
            onConfirm: async () => {
                try {
                    await attemptService.discardAttempt(quiz.id);
                    setSavedAttempts(prev => prev.filter(q => q.id !== quiz.id));
                    toast.success('Saved quiz attempt discarded.');
                } catch (err) {
                    console.error('Failed to discard attempt:', err);
                    const msg = err?.response?.data?.message || 'Failed to discard saved attempt.';
                    toast.error(msg);
                    throw new Error(msg);
                }
            },
        });
    };

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get('/categories');
            const list = Array.isArray(res.data)
                ? res.data
                : Array.isArray(res.data?.categories)
                    ? res.data.categories
                    : [];
            setCategories(list);
        } catch (err) {
            console.error('[Technologies Fetch Error]:', err);
            setError(err.response?.data?.message || 'Unable to load technology tracks. Please check your connection and try again.');
            toast.error("Failed to load technologies");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    // Close session modal on Escape key for keyboard accessibility
    useEffect(() => {
        if (!selectedCatForSession) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setSelectedCatForSession(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedCatForSession]);

    const handleCategoryClick = useCallback(async (cat) => {
        if (Number(cat?.questionCount || 0) <= 0) return;
        const seoTrack = getTechnologySeoBySlug(cat.slug || cat.name);
        trackTechnologyView({
            technology: cat.name,
            slug: seoTrack?.slug || cat.slug || '',
            pagePath: seoTrack?.path || '/technologies',
            source: 'session_selector',
            questionCount: Number(cat.questionCount || 0),
            sessionCount: Array.isArray(cat.sessions) ? cat.sessions.length : undefined
        });
        setSelectedCatForSession(cat);
        setChosenSession(1);
        setCustomSessionNo('');
        setIsCustomMode(false);
        setLoadingSessions(true);
        setSessionsError(null);
        setSessionsList([]);

        try {
            const res = await axios.get(`/questions/sessions?category=${encodeURIComponent(cat.name)}`);
            if (Array.isArray(res.data) && res.data.length > 0) {
                setSessionsList(res.data);
                // Set first available session as default
                setChosenSession(res.data[0].session || 1);
            } else {
                setSessionsError('No published question sessions are available for this category right now.');
            }
        } catch (error) {
            console.error('[Quiz Session Fetch Error]:', error);
            setSessionsError(error.response?.data?.message || 'Unable to load quiz sessions. Please try again.');
        } finally {
            setLoadingSessions(false);
        }
    }, []);

    // Track public technology hub view once categories load
    useEffect(() => {
        if (!loading && !isDashboard && categories.length > 0) {
            const populatedCount = categories.filter(c => c && c.isEnabled !== false && Number(c.questionCount || 0) > 0).length;
            trackTechnologyView({
                technology: 'All Technologies',
                slug: 'all',
                pagePath: '/technologies',
                source: 'technology_catalog',
                questionCount: populatedCount
            });
        }
    }, [loading, isDashboard, categories]);

    // Auto-open session modal when navigated with ?start=<tech>
    useEffect(() => {
        const startParam = (searchParams.get('start') || '').trim();
        if (!startParam || loading || categories.length === 0) return;
        const startKey = startParam.toLowerCase();
        if (autoStartedRef.current === startKey) return;
        const matched = categories.find(c =>
            c && c.isEnabled !== false && Number(c.questionCount || 0) > 0 &&
            (String(c.name || '').toLowerCase() === startKey || String(c.slug || '').toLowerCase() === startKey)
        );
        if (matched) {
            autoStartedRef.current = startKey;
            handleCategoryClick(matched);
        }
    }, [searchParams, loading, categories, handleCategoryClick]);

    const handleStartQuiz = (overrideSession = null) => {
        if (!selectedCatForSession) return;
        if (sessionsList.length === 0) {
            toast.error(sessionsError || 'No published quiz sessions are available for this category.');
            return;
        }
        
        let finalSession = overrideSession !== null ? overrideSession : chosenSession;
        
        if (isCustomMode && overrideSession === null) {
            const parsed = parseInt(customSessionNo, 10);
            if (isNaN(parsed) || parsed < 1) {
                toast.error("Please enter a valid Session Number (1 or greater)");
                return;
            }
            finalSession = parsed;
        }

        const matchedMeta = sessionsList.find(s => s.session === finalSession);
        const sessionTitle = (matchedMeta?.title && matchedMeta.title !== `Session ${finalSession}`)
            ? matchedMeta.title
            : undefined;

        navigate('/quiz/start', {
            state: {
                category: selectedCatForSession.name,
                language: selectedCatForSession.name,
                session: finalSession,
                ...(sessionTitle ? { sessionTitle } : {})
            }
        });
        setSelectedCatForSession(null);
    };

    const safeCategories = Array.isArray(categories) ? categories : [];
    const activeCategories = safeCategories
        .filter(c => c && c.isEnabled !== false && Number(c.questionCount || 0) > 0);
    const availableDomains = DOMAIN_FILTERS.filter(
        d => d.id === 'all' || activeCategories.some(c => matchesTechnologyDomain(c, d.id))
    );
    const filtered = activeCategories
        .filter(c => matchesTechnologyDomain(c, selectedDomain))
        .filter(c => {
            const q = searchQuery.toLowerCase().trim();
            if (!q) return true;
            const name = (c.name || '').toLowerCase();
            const slug = (c.slug || '').toLowerCase();
            const isCSharpQuery = q === 'c#' || q === 'csharp' || q === 'c sharp' ||
                ['c-sharp', 'dotnet', '.net', 'c sharp', 'csharp'].some(
                    alias => alias === q || (q.length >= 2 && alias.includes(q))
                );
            if (isCSharpQuery && (name === 'c#' || slug === 'csharp')) return true;
            const isReactQuery = q === 'react js' || q === 'reactjs' || q === 'react.js' || q === 'react';
            if (isReactQuery && (name === 'react.js' || name === 'react' || slug === 'react')) return true;
            const isMaterialUiQuery = q === 'mui' || q === 'materialui' || q === 'material-ui' || q === 'material ui' || q === 'mterial ui';
            if (isMaterialUiQuery && (name === 'material ui' || slug === 'material-ui' || slug === 'materialui')) return true;
            const isMongoDbQuery = q === 'mongo db' || q === 'mongodb' || q === 'mongo';
            if (isMongoDbQuery && (name === 'mongodb' || slug === 'mongodb')) return true;
            const isAzureQuery = q === 'microsoft azure' || q === 'ms azure' || q === 'windows azure' || q === 'azure';
            if (isAzureQuery && (name === 'azure' || name.includes('azure') || slug === 'azure')) return true;
            const isAgileDevOpsQuery = q === 'agile and devops' || q === 'agile & devops' || q === 'agile devops' || q === 'agile' || q === 'devops' || q === 'scrum' || q === 'ci/cd' || q === 'cicd';
            if (isAgileDevOpsQuery && (name === 'agile & devops' || name === 'agile and devops' || name.includes('agile') || slug === 'agile-devops')) return true;
            return name.includes(q) || slug.includes(q);
        });

    const totalQuestionsInTrack = sessionsList.reduce((sum, s) => sum + (s.count || 0), 0);
    const hasSessionTitles = sessionsList.some(s => s.title && s.title !== `Session ${s.session}`);
    const selectedSessionMeta = sessionsList.find(s => s.session === chosenSession);
    const selectedSessionTitle = !isCustomMode && chosenSession !== 'all' && selectedSessionMeta?.title && selectedSessionMeta.title !== `Session ${chosenSession}`
        ? selectedSessionMeta.title
        : '';

    const mainContent = (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
                <div className="badge-emerald mx-auto mb-3"><Sparkles size={12} /> Technologies</div>
                <h1 className="text-2xl xs:text-3xl lg:text-4xl font-display font-extrabold text-[var(--foreground)] mb-2">Choose Your <span className="underline decoration-current/25 underline-offset-4">Tech Stack</span> <span className="block sm:inline text-lg xs:text-xl lg:text-2xl font-bold text-[var(--foreground-muted)]">— Programming &amp; Technology Quizzes</span></h1>
                <p className="text-sm text-[var(--foreground-muted)] max-w-2xl mx-auto">
                    Browse technology tracks with published questions. Select an available category below to choose a session and start your quiz.
                </p>
            </div>

            {/* ═══════════════════════════════════════════════════════════
                 SAVED / IN-PROGRESS QUIZZES CARD SECTION
               ═══════════════════════════════════════════════════════════ */}
            {savedAttempts.length > 0 && (
                <div className="mb-8 card p-5 sm:p-6 rounded-3xl border-2 border-[#193D35]/25 bg-gradient-to-br from-[#193D35]/5 via-[var(--card-bg)] to-[#F3E5C5]/10 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#193D35] text-white flex items-center justify-center shadow-md shrink-0">
                                <BookmarkCheck size={20} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-base sm:text-lg font-display font-extrabold text-[var(--foreground)]">
                                        Saved In-Progress Quizzes
                                    </h2>
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#193D35] text-white shadow-2xs">
                                        {savedAttempts.length} Saved
                                    </span>
                                </div>
                                <p className="text-xs text-[var(--foreground-muted)]">
                                    Continue your quiz exactly where you stopped with your score and previous answers preserved.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                        {savedAttempts.map(quiz => {
                            const completedCount = quiz.answeredCount || 0;
                            const totalQ = quiz.totalQuestions || 0;
                            const pct = quiz.progressPercentage !== undefined ? quiz.progressPercentage : (totalQ > 0 ? Math.round((completedCount / totalQ) * 100) : 0);
                            const lastSaved = quiz.lastSavedAt || quiz.updatedAt;

                            return (
                                <div
                                    key={quiz.id}
                                    className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35]/60 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                                >
                                    <div className="space-y-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h3 className="text-base font-display font-bold text-[var(--foreground)] group-hover:text-[#193D35] transition-colors line-clamp-1">
                                                    {quiz.category || quiz.technology}
                                                </h3>
                                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#F3E5C5] text-[#193D35] border border-[#E2D0A6]">
                                                        {quiz.session === 0 ? 'All Sessions' : `Session ${quiz.session}`}
                                                    </span>
                                                    <span className="text-[11px] text-[var(--foreground-muted)] flex items-center gap-1 font-medium">
                                                        <Clock size={11} /> {formatTimeAgo(lastSaved)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Progress Bar & Counter */}
                                        <div className="space-y-1.5 pt-1">
                                            <div className="flex items-center justify-between text-xs font-semibold">
                                                <span className="text-[var(--foreground-muted)]">
                                                    <strong className="text-[var(--foreground)]">{completedCount}</strong> / {totalQ} questions completed
                                                </span>
                                                <span className="text-[#193D35] font-black">{pct}%</span>
                                            </div>
                                            <div className="w-full h-2 rounded-full bg-[var(--muted-bg)] overflow-hidden border border-[var(--card-border)]/50">
                                                <div
                                                    className="h-full bg-gradient-to-r from-[#193D35] to-[#42665B] rounded-full transition-all duration-500"
                                                    style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-2 pt-2 border-t border-[var(--card-border)]">
                                        <button
                                            onClick={() => handleResumeQuiz(quiz)}
                                            className="btn-primary flex-1 justify-center py-2 text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                                        >
                                            <Play size={13} className="fill-white" /> Resume Quiz
                                        </button>
                                        <button
                                            onClick={() => handleDiscardSavedAttempt(quiz)}
                                            className="p-2 rounded-xl text-[var(--foreground-muted)] hover:text-red-600 hover:bg-red-500/10 border border-transparent hover:border-red-200 transition-all cursor-pointer shrink-0"
                                            title="Discard saved attempt"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Search & Domain Filters */}
            <div className="max-w-3xl mx-auto mb-7 space-y-3">
                <div className="relative max-w-md mx-auto">
                    <Search size={16} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] pointer-events-none" />
                    <input
                        type="search"
                        aria-label="Search technology quizzes"
                        placeholder="Search technologies (e.g. HTML, React, SQL Server, Dart)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full min-h-[44px] bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl py-2.5 pl-10 pr-10 text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--foreground-muted)] focus:outline-none focus:ring-2 focus:ring-[#193D35]/30 focus:border-[#193D35] dark:focus:border-emerald-400 transition-all"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Clear technology search"
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer"
                        >
                            <X size={15} />
                        </button>
                    )}
                </div>

                <div role="group" aria-label="Filter technologies by domain" className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center justify-start sm:justify-center gap-2 min-h-[44px] pb-1">
                    {(loading ? DOMAIN_FILTERS : availableDomains).map(domain => {
                        const isActive = selectedDomain === domain.id;
                        return (
                            <button
                                key={domain.id}
                                type="button"
                                aria-pressed={isActive}
                                disabled={loading}
                                onClick={() => setSelectedDomain(domain.id)}
                                className={`shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                    isActive
                                        ? 'bg-[#193D35] text-[#FCFAF4] border-[#193D35] shadow-xs'
                                        : 'bg-[var(--card-bg)] text-[var(--foreground-muted)] border-[var(--card-border)] hover:border-[#193D35] dark:hover:border-emerald-400 hover:text-[var(--foreground)]'
                                }`}
                            >
                                {domain.label}
                            </button>
                        );
                    })}
                </div>

                <p className="text-center text-xs text-[var(--foreground-muted)] min-h-[18px]" role="status" aria-live="polite">
                    {loading
                        ? 'Loading active technology quiz tracks...'
                        : activeCategories.length > 0
                            ? <>Showing <strong className="text-[var(--foreground)]">{filtered.length}</strong> of {activeCategories.length} active technology quiz {activeCategories.length === 1 ? 'track' : 'tracks'}</>
                            : null}
                </p>
            </div>

            {loading ? (
                <div aria-busy="true" aria-label="Loading technology tracks" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {Array.from({ length: 8 }).map((_, idx) => (
                        <div
                            key={idx}
                            className="h-[236px] rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 animate-pulse flex flex-col justify-between"
                        >
                            <div className="space-y-3">
                                <div className="w-11 h-11 rounded-xl bg-[var(--muted-bg)]" />
                                <div className="h-5 w-2/3 rounded bg-[var(--muted-bg)]" />
                                <div className="h-3 w-full rounded bg-[var(--muted-bg)]" />
                            </div>
                            <div className="h-10 w-full rounded-xl bg-[var(--muted-bg)]" />
                        </div>
                    ))}
                </div>
            ) : error && safeCategories.length === 0 ? (
                <div className="max-w-md mx-auto text-center py-14 card p-8 rounded-3xl space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
                        <AlertCircle size={28} />
                    </div>
                    <h2 className="text-lg font-display font-bold text-[var(--foreground)]">Unable to load technologies</h2>
                    <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">{error}</p>
                    <button
                        type="button"
                        onClick={fetchCategories}
                        className="btn-primary inline-flex items-center gap-2 text-xs py-2.5 px-6 mx-auto cursor-pointer"
                    >
                        <RefreshCw size={14} /> Retry
                    </button>
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                    <Code2 size={36} className="text-[var(--foreground-muted)] mx-auto" aria-hidden="true" />
                    <p className="text-sm font-semibold text-[var(--foreground)]">No matching technology quiz tracks found.</p>
                    <p className="text-xs text-[var(--foreground-muted)] max-w-md mx-auto">
                        Only categories with published questions are listed here. Try another keyword or reset your filters.
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                            type="button"
                            onClick={() => { setSearchQuery(''); setSelectedDomain('all'); }}
                            className="btn-primary text-xs py-2 px-4 rounded-xl min-h-[40px] cursor-pointer"
                        >
                            Reset Filters
                        </button>
                        <Link to="/games" className="btn-secondary text-xs py-2 px-4 rounded-xl min-h-[40px]">
                            Explore Coding Games
                        </Link>
                    </div>
                </div>
            ) : (
                <section id="quiz-tracks" aria-label="Technology Quiz Tracks" className="scroll-mt-24">
                    <h2 className="sr-only">Available Technology Quiz Tracks</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {filtered.map((cat) => {
                            const hasMultipleSessions = Array.isArray(cat.sessions) && cat.sessions.length > 1;
                            const seoTrack = getTechnologySeoBySlug(cat.slug || cat.name);
                            const practicePreview = seoTrack?.h3s?.[0]
                                || 'Session-wise practice covering core concepts and real code scenarios.';
                            return (
                                <article
                                    key={cat.id || cat.name}
                                    className="group bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5 text-left hover:border-[#193D35] dark:hover:border-emerald-400 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-3"
                                >
                                    <div>
                                        <div className="mb-3 flex items-start justify-between gap-2">
                                            <TechLogo
                                                name={cat.name}
                                                className="group-hover:scale-105 transition-transform duration-500"
                                            />
                                            {seoTrack?.categoryLabel && (
                                                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--muted-bg)] text-[var(--foreground-muted)] border border-[var(--card-border)] truncate max-w-[130px]">
                                                    {seoTrack.categoryLabel}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-lg font-display font-bold text-[var(--foreground)] mb-1 group-hover:text-[#193D35] dark:group-hover:text-emerald-400 transition-colors">
                                            {cat.name}
                                        </h3>
                                        <p className="text-xs text-[var(--foreground-muted)] leading-relaxed line-clamp-2">
                                            {practicePreview}
                                        </p>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2.5 border-t border-[var(--card-border)]">
                                            <div className="flex items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
                                                <BookOpen size={13} aria-hidden="true" /> {cat.questionCount !== undefined ? `${cat.questionCount} Questions` : 'Question Bank'}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
                                                <Layers size={13} aria-hidden="true" />
                                                {hasMultipleSessions
                                                    ? (cat.sessions.length > 5 ? `${cat.sessions.length} Sessions` : `Sessions: ${cat.sessions.join(', ')}`)
                                                    : (Array.isArray(cat.sessions) && cat.sessions.length === 1 ? `Session ${cat.sessions[0]}` : 'Multi-Session')}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleCategoryClick(cat)}
                                                className="btn-primary flex-1 min-h-[42px] justify-center py-2 px-3 text-xs font-bold rounded-xl cursor-pointer"
                                            >
                                                <span>Start Quiz</span>
                                                <ArrowRight size={13} aria-hidden="true" />
                                            </button>
                                            {seoTrack && (
                                                <Link
                                                    to={seoTrack.path}
                                                    className="inline-flex min-h-[42px] items-center justify-center px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--muted-bg)]/60 hover:border-[#193D35] dark:hover:border-emerald-400 text-[11px] font-bold text-[var(--foreground)] transition-colors shrink-0"
                                                    title={`View ${cat.name} guide and coding games`}
                                                >
                                                    Guide
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Semantic Crawlable Technology Guides Section for Search Engine Spiders */}
            <section aria-label="Technology Learning & Assessment Tracks" className="mt-12 pt-8 border-t border-[var(--card-border)]">
                <div className="text-center max-w-2xl mx-auto mb-6">
                    <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)] mb-2">
                        Explore Technology Guides &amp; Assessment Tracks
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)]">
                        Deep dive into topic-specific questions, coding challenges, and key learning objectives across our supported programming stacks.
                    </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-4xl mx-auto">
                    {TECHNOLOGY_SEO_SLUGS.map(slug => {
                        const cfg = SEO_PAGES_CONFIG[slug];
                        if (!cfg) return null;
                        if (safeCategories.length > 0 && !hasPublishedCategory(safeCategories, cfg.categoryMatcher || [cfg.name])) {
                            return null;
                        }
                        return { name: cfg.name, slug: cfg.slug };
                    }).filter(Boolean).map(t => (
                        <Link
                            key={t.slug}
                            to={`/technologies/${t.slug}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--foreground)] hover:border-[#193D35] hover:text-[#193D35] dark:hover:text-emerald-400 transition-all shadow-xs"
                        >
                            <span>{t.name} Quizzes &amp; Practice</span>
                            <ArrowRight size={12} className="opacity-60" />
                        </Link>
                    ))}
                </div>
            </section>

            {/* Quiz Information Frequently Asked Questions */}
            {!isDashboard && (
                <div className="mt-10">
                    <MonetagAdSpace slot="technologies" />
                    <FaqSection
                        id="technologies-quiz-faq"
                        title="Programming Quiz Sessions — Frequently Asked Questions"
                        subtitle="Answers about how Hangbug structures technology quizzes, tracks live categories, saves attempts, and awards completion certificates."
                        faqs={PAGE_FAQS.technologies}
                        footerLink={{ label: 'Explore Programming Q&A Hub', to: '/questions' }}
                    />
                </div>
            )}

            {/* ═══════════════════════════════════════════════════════════
                 SESSION SELECTION & ADD SESSION NO MODAL
               ═══════════════════════════════════════════════════════════ */}
            {selectedCatForSession && typeof document !== 'undefined' && createPortal(
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="session-modal-title"
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
                    onClick={(e) => { if (e.target === e.currentTarget) setSelectedCatForSession(null); }}
                >
                    <div className="card p-4 xs:p-6 sm:p-7 rounded-3xl max-w-lg w-full shadow-2xl space-y-5 animate-scale-in relative border border-[var(--card-border)] bg-[var(--card-bg)] max-h-[90dvh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <TechLogo name={selectedCatForSession.name} />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#193D35] bg-[#F3E5C5] px-2.5 py-0.5 rounded-full border border-[#E2D0A6]">
                                            Sessions
                                        </span>
                                        {totalQuestionsInTrack > 0 && (
                                            <span className="text-[10px] font-bold text-[var(--foreground-muted)]">
                                                {totalQuestionsInTrack} Total Questions
                                            </span>
                                        )}
                                    </div>
                                    <h2 id="session-modal-title" className="text-xl font-display font-extrabold text-[var(--foreground)] mt-1">
                                        {selectedCatForSession.name}
                                    </h2>
                                </div>
                            </div>
                            <button
                                type="button"
                                aria-label="Close session selector"
                                onClick={() => setSelectedCatForSession(null)}
                                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--muted-bg)] transition-all cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {loadingSessions ? (
                            <div className="py-12 flex flex-col items-center justify-center space-y-2">
                                <Loader2 size={28} className="animate-spin text-[#193D35]" />
                                <p className="text-xs text-[var(--foreground-muted)] font-medium">Loading all sessions...</p>
                            </div>
                        ) : sessionsError ? (
                            <p role="alert" className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600">
                                {sessionsError}
                            </p>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <label className="text-xs font-bold text-[var(--foreground)] flex items-center gap-1.5">
                                            <ListChecks size={14} className="text-[#193D35]" />
                                            <span>Sessions</span>
                                        </label>
                                        <span className="text-[10px] font-semibold text-[var(--foreground-muted)]">
                                            Select any session to start
                                        </span>
                                    </div>

                                    {/* Option 1: Full Track / All Sessions Card */}
                                    {sessionsList.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsCustomMode(false);
                                                setChosenSession('all');
                                            }}
                                            className={`w-full p-3.5 mb-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                                                !isCustomMode && chosenSession === 'all'
                                                    ? 'bg-[#193D35] text-white border-[#193D35] shadow-md ring-2 ring-[#193D35]/30'
                                                    : 'bg-[var(--muted-bg)] border-[var(--card-border)] hover:border-[#193D35] text-[var(--foreground)]'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                                                    !isCustomMode && chosenSession === 'all'
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-[#F3E5C5] text-[#193D35] border border-[#E2D0A6]'
                                                }`}>
                                                    <Zap size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-extrabold">All Sessions (Complete Track)</p>
                                                    <p className={`text-[10px] ${!isCustomMode && chosenSession === 'all' ? 'text-white/80' : 'text-[var(--foreground-muted)]'}`}>
                                                        Practice all {totalQuestionsInTrack} questions across all sessions combined
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <span className={`text-xs font-black font-mono px-2.5 py-1 rounded-full ${
                                                    !isCustomMode && chosenSession === 'all'
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-[var(--card-bg)] text-[#193D35] border border-[var(--card-border)]'
                                                }`}>
                                                    {totalQuestionsInTrack} Qs
                                                </span>
                                            </div>
                                        </button>
                                    )}

                                    {/* Option 2: Individual Sessions Grid */}
                                    <div className={`${hasSessionTitles ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1' : 'grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-2.5'} mb-3`}>
                                        {sessionsList.map(s => {
                                            const isSelected = !isCustomMode && chosenSession === s.session;
                                            const customTitle = s.title && s.title !== `Session ${s.session}` ? s.title : null;
                                            return (
                                                <button
                                                    key={s.session}
                                                    type="button"
                                                    onClick={() => {
                                                        setIsCustomMode(false);
                                                        setChosenSession(s.session);
                                                    }}
                                                    className={`p-3 rounded-2xl border transition-all cursor-pointer relative ${
                                                        hasSessionTitles ? 'text-left' : 'text-center'
                                                    } ${
                                                        isSelected
                                                            ? 'bg-[#193D35] text-white border-[#193D35] shadow-md ring-2 ring-[#193D35]/30'
                                                            : 'bg-[var(--muted-bg)] border-[var(--card-border)] hover:border-[#193D35] text-[var(--foreground)]'
                                                    }`}
                                                >
                                                    {isSelected && (
                                                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-white text-[#193D35] flex items-center justify-center">
                                                            <Check size={10} strokeWidth={3} />
                                                        </div>
                                                    )}
                                                    <div className={hasSessionTitles ? 'pr-5' : ''}>
                                                        <p className="text-xs font-black">
                                                            {`Session ${s.session}`}
                                                        </p>
                                                        {customTitle && (
                                                            <p className={`text-[11px] mt-0.5 font-semibold line-clamp-2 leading-snug ${isSelected ? 'text-white/95' : 'text-[var(--foreground)]'}`}>
                                                                {customTitle}
                                                            </p>
                                                        )}
                                                        <p className={`text-[10px] mt-0.5 font-semibold ${isSelected ? 'text-white/80' : 'text-[#193D35]'}`}>
                                                            {s.count} {s.count === 1 ? 'Question' : 'Questions'}
                                                        </p>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Option 3: Add / Enter Custom Session No Toggle & Input */}
                                    {selectedCatForSession?.name?.toLowerCase() !== 'seo' && (
                                        <div className="p-3.5 rounded-2xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] space-y-2">
                                            <button
                                                type="button"
                                                onClick={() => setIsCustomMode(!isCustomMode)}
                                                className="w-full flex items-center justify-between text-xs font-bold text-[var(--foreground)] cursor-pointer"
                                            >
                                                <span className="flex items-center gap-1.5">
                                                    <Hash size={14} className="text-[#193D35]" />
                                                    Enter Custom Session No
                                                </span>
                                                <span className="text-[10px] font-semibold text-[#193D35] underline">
                                                    {isCustomMode ? 'Use listed sessions' : '+ Choose custom session number'}
                                                </span>
                                            </button>

                                            {isCustomMode && (
                                                <div className="pt-2 animate-fade-in space-y-2">
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            placeholder="e.g. 2, 3, 5..."
                                                            value={customSessionNo}
                                                            onChange={(e) => setCustomSessionNo(e.target.value)}
                                                            className="input-field text-xs py-2 flex-1 font-mono font-bold"
                                                            autoFocus
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const val = parseInt(customSessionNo, 10);
                                                                if (val > 0) {
                                                                    setChosenSession(val);
                                                                    toast.info(`Selected Session ${val}`);
                                                                }
                                                            }}
                                                            className="btn-secondary text-xs py-2 px-3 shrink-0"
                                                        >
                                                            Select
                                                        </button>
                                                    </div>
                                                    <p className="text-[10px] text-[var(--foreground-muted)]">
                                                        Enter any session number you want to practice.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Active Selection Live Summary */}
                                <div className="p-3 rounded-xl bg-[#F3E5C5]/50 border border-[#E2D0A6] flex items-center justify-between gap-3 text-xs">
                                    <span className="font-semibold text-[var(--foreground)] shrink-0">Selected Session:</span>
                                    <span className="font-extrabold text-[#193D35] flex items-center gap-1.5 text-right min-w-0">
                                        <CheckCircle2 size={13} className="text-[#193D35] shrink-0" />
                                        <span className="truncate">
                                            {selectedCatForSession.name} · {
                                                isCustomMode
                                                    ? `Session ${customSessionNo || chosenSession}`
                                                    : chosenSession === 'all'
                                                        ? 'All Sessions (Complete Track)'
                                                        : selectedSessionTitle
                                                            ? `Session ${chosenSession}: ${selectedSessionTitle}`
                                                            : `Session ${chosenSession}`
                                            }
                                        </span>
                                    </span>
                                </div>

                                {/* Modal Actions */}
                                <div className="flex flex-col-reverse xs:flex-row gap-2.5 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedCatForSession(null)}
                                        className="btn-secondary flex-1 justify-center text-xs py-2.5 min-h-11 cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleStartQuiz()}
                                        className="btn-primary flex-1 justify-center text-xs py-2.5 min-h-11 shadow-md shadow-[#193D35]/20 cursor-pointer font-bold"
                                    >
                                        <Play size={14} /> {
                                            !isCustomMode && chosenSession === 'all'
                                                ? 'Start All Sessions Quiz'
                                                : 'Start Session Quiz'
                                        }
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>,
                document.body
            )}
        </div>
    );

    if (isDashboard) {
        return <div className="space-y-6 animate-fade-up">{mainContent}</div>;
    }

    return (
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col">
            <Navbar />
            <main className="flex-1 pt-24 pb-12 min-h-0" data-adsense-content={activeTechItems.length > 0 ? 'published' : undefined}>
                {mainContent}
            </main>
            <Footer />
        </div>
    );
}
