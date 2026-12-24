import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Code2,
    Gamepad2,
    Award,
    Play,
    Sparkles,
    Layers,
    CheckCircle2,
    Loader2
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import BrandLogo from '../../components/BrandLogo';
import FaqSection from '../../components/FaqSection';
import MonetagAdSpace from '../../components/MonetagAdSpace';
import usePageSeo from '../../hooks/usePageSeo';
import { getTechnologySeoBySlug, TECHNOLOGY_SEO_SLUGS, SEO_PAGES_CONFIG, resolveGameTechnologyGuide } from '../../config/seoPagesConfig';
import { getTechnologyGeoGuide } from '../../config/technologyGeoGuides';
import { hasPublishedCategory } from '../../utils/categoryAvailability';
import { getAeoQuestionsByTrack, getTechnologyFaqs } from '../../services/aeoContent';
import { FALLBACK_GAMES, FALLBACK_TECHNOLOGIES } from '../../services/gameService';
import TechIcon from '../games/components/TechIcon';
import NotFound from '../NotFound';
import { trackTechnologyView } from '../../utils/analytics';

const TOPIC_DETAILS = {
    html: [
        'Use semantic HTML5 elements (<header>, <nav>, <main>, <article>, <section>, <footer>) to structure accessible documents.',
        'Build validated web forms with input types, labels, fieldsets, and ARIA attributes for screen reader compatibility.',
        'Optimize document head metadata, responsive images, alt attributes, and heading hierarchy for search engines.'
    ],
    css: [
        'Calculate selector specificity accurately across inline styles, IDs, classes, attributes, and pseudo-elements.',
        'Design flexible one-dimensional and two-dimensional page layouts using CSS Flexbox and CSS Grid.',
        'Implement responsive media queries, CSS custom properties (variables), transitions, and stacking contexts.'
    ],
    javascript: [
        'Master variable declarations (let, const), lexical scope, closures, hoisting, and higher-order array methods.',
        'Trace asynchronous execution across callbacks, Promises, async/await, microtask queues, and the event loop.',
        'Debug type coercion, prototype inheritance, object destructuring, and DOM event propagation.'
    ],
    react: [
        'Build reusable functional components using JSX syntax, one-way props data flow, and conditional rendering.',
        'Manage local and shared state with useState, useReducer, useEffect dependency arrays, and useContext.',
        'Optimize rendering performance with useMemo, useCallback, React keys, and concurrent UI patterns.'
    ],
    php: [
        'Write clean server-side PHP scripts using strict types, associative arrays, string functions, and superglobals.',
        'Apply Object-Oriented Programming in PHP with classes, visibility modifiers, interfaces, traits, and namespaces.',
        'Handle HTTP requests, sessions, cookies, and parameterized PDO database queries safely.'
    ],
    laravel: [
        'Define expressive web and API routes, route model binding, controllers, and custom middleware pipelines.',
        'Model relational data with Eloquent ORM relationships, query scopes, migrations, and eager loading.',
        'Structure views and validation using Blade components, Form Request validation, and the Laravel service container.'
    ],
    mysql: [
        'Write precise SQL SELECT queries using WHERE filters, ORDER BY sorting, LIMIT pagination, and aggregate functions.',
        'Combine normalized tables using INNER JOIN, LEFT JOIN, RIGHT JOIN, GROUP BY, and HAVING clauses.',
        'Design relational schemas with primary keys, foreign key constraints, composite indexes, and ACID transactions.'
    ],
    mongodb: [
        'Design flexible BSON document schemas using embedded subdocuments and referenced collection relationships.',
        'Execute CRUD operations with comparison, logical, array, and element query operators in MongoDB.',
        'Build multi-stage aggregation pipelines ($match, $group, $lookup, $project, $sort) and compound indexes.'
    ],
    flutter: [
        'Understand widget lifecycle differences between StatelessWidget, StatefulWidget, State, and BuildContext.',
        'Compose responsive mobile and multi-platform layouts using Row, Column, Stack, Expanded, and ListView.',
        'Manage declarative UI state updates, navigation routes, theming, and asynchronous FutureBuilder widgets.'
    ],
    dart: [
        'Write sound null-safe Dart code using nullable types (?), null-aware operators (??, ?.), and late initialization.',
        'Handle asynchronous workflows with Future, async/await, Stream subscriptions, and isolates.',
        'Use Dart classes, named constructors, factory constructors, mixins, generics, and collection-if/for literals.'
    ],
    python: [
        'Manipulate core Python data structures including lists, tuples, dictionaries, and sets with idiomatic comprehensions.',
        'Define modular functions using *args, **kwargs, lambda expressions, generators (yield), and decorators.',
        'Apply Python OOP principles, exception handling, context managers, and understand GIL concurrency behavior.'
    ],
    'programming-fundamentals': [
        'Evaluate boolean expressions, truth tables, conditional branching, loop invariants, and recursion base cases.',
        'Apply the four pillars of Object-Oriented Programming: encapsulation, abstraction, inheritance, and polymorphism.',
        'Analyze core data structures (arrays, stacks, queues, linked lists, trees, hash maps) and Big-O time/space complexity.'
    ],
    typescript: [
        'Eliminate runtime surprises using interfaces, literal unions, readonly modifiers, unknown vs. any, and narrowing predicates.',
        'Compose reusable generic APIs with constraints, Pick/Omit/Partial/Record utility types, and discriminated union switches.',
        'Leverage advanced compiler safety including satisfies, as const assertions, conditional infer, mapped types, and strict indexed access.'
    ],
    nextjs: [
        'Structure Next.js App Router segments using shared layout.tsx wrappers, dynamic [slug] routes, Route Groups, and Metadata APIs.',
        'Separate React Server Components from interactive "use client" boundaries, streaming Suspense loading.tsx, and Server Actions.',
        'Optimize production caching, revalidateTag/revalidatePath invalidation, Edge middleware, next/font, and dynamic sitemaps.'
    ],
    docker: [
        'Build deterministic Docker images and map container ports cleanly using COPY, .dockerignore, exec-form CMD/ENTRYPOINT, and flags.',
        'Persist database state with named volumes, debug live containers, and orchestrate multi-service stacks via Compose healthchecks.',
        'Shrink production image size and attack surface with layer-cache ordering, multi-stage builds, BuildKit secrets, and non-root USERs.'
    ],
    sql: [
        'Write accurate SELECT queries following SQL logical execution order, NULL-safe IS NULL predicates, and INNER vs. LEFT JOIN filtering.',
        'Compute conditional aggregates using GROUP BY, HAVING, CASE expressions, EXISTS, and ACID transactional boundaries.',
        'Tune query performance with window functions (ROW_NUMBER, RANK, DENSE_RANK), CTEs, SARGable predicates, and composite B-Tree indexes.'
    ],
    tailwindcss: [
        'Compose responsive layouts using Tailwind CSS spacing scales, typography helpers, color opacity modifiers, and flex/grid gap utilities.',
        'Stack dark mode, responsive min-width breakpoints, and parent/sibling state modifiers with group-hover and peer-invalid.',
        'Use arbitrary values/properties cleanly, understand @apply bundle trade-offs, and avoid dynamic template-string class purges.'
    ],
    git: [
        'Navigate Working Directory, Staging Index, and repository HEAD cleanly using git status, git diff --staged, git switch, and git fetch.',
        'Combine branches safely via merge vs. rebase, undo shared commits with git revert, stash WIP edits, and resolve conflicts.',
        'Rescue lost local commits with git reflog, isolate regressions in O(log N) via git bisect, manage worktrees, and push with --force-with-lease.'
    ],
    github: [
        'Collaborate across repositories using forks, Draft Pull Requests, closing issue keywords, semantic Releases, and GitHub CLI (gh).',
        'Enforce team engineering quality with Branch Protection Rulesets, CODEOWNERS reviewers, suggestion blocks, and Dependabot.',
        'Harden GitHub Actions CI/CD pipelines with minimal GITHUB_TOKEN permissions, SHA-pinned actions, OIDC auth, and secret scanning.'
    ],
    angular: [
        'Build modern standalone Angular components using property/event binding, @for/@if control flow, pipes, and input/output contracts.',
        'Inject shared singleton services cleanly with inject(), cancel stale HTTP streams via switchMap, and guard lazy routes.',
        'Boost UI responsiveness using reactive Angular Signals, OnPush change detection, typed nonNullable forms, and @defer viewport blocks.'
    ],
    vue: [
        'Structure Vue 3 Single-File Components with script setup, v-if vs. v-show, keyed v-for lists, slots, and scoped CSS.',
        'Manage reactive state accurately using ref vs. reactive, toRefs, memoized computed properties, watch/watchEffect, and defineModel.',
        'Scale Vue apps with Pinia storeToRefs, Vue Router navigation guards, defineAsyncComponent, Teleport, and v-memo optimization.'
    ],
    django: [
        'Organize MVT applications with clean path converters, Django Template inheritance, CSRF protection, static files, and Django Admin.',
        'Eliminate N+1 queries using select_related and prefetch_related, and perform race-safe atomic updates with F() and Q() expressions.',
        'Harden production backends with transaction.on_commit hooks, DRF serializer optimization, async ORM calls, and proxy TLS headers.'
    ],
    bootstrap: [
        'Architect responsive 12-column Flexbox grids across xs–xxl breakpoints with logical RTL spacing (ms/me) and g-* gutters.',
        'Implement accessible Bootstrap 5 forms, floating labels, responsive navbars, equal-height cards, and data-bs-* modals.',
        'Customize Bootstrap themes efficiently via --bs-* CSS variables, Sass !default variable ordering, $utilities maps, and tree shaking.'
    ],
    wordpress: [
        'Navigate the WordPress Template Hierarchy, build upgrade-safe child themes, enqueue scripts properly, and register Custom Post Types.',
        'Extend WordPress cleanly using Action vs. Filter hooks, return-safe shortcodes, wp_reset_postdata(), Transients, and block.json.',
        'Protect sites against CSRF, XSS, and SQLi using nonces, current_user_can(), late escaping, $wpdb->prepare(), and REST permission_callback.'
    ],
    'agile-devops': [
        'Apply Agile Manifesto values, Scrum ceremonies, Product Backlog refinement, Sprint reviews, and Kanban WIP limits.',
        'Design automated CI/CD pipelines covering build verification, unit/integration gates, blue-green deployments, and rollbacks.',
        'Strengthen DevOps delivery using infrastructure-as-code, observability, incident postmortems, and cross-functional collaboration.'
    ],
    'sql-server': [
        'Write accurate Microsoft SQL Server T-SQL queries with JOINs, CTEs, subqueries, window functions, and GROUP BY aggregations.',
        'Build maintainable database logic using stored procedures, user-defined functions, views, constraints, and triggers.',
        'Optimize SQL Server performance with clustered/non-clustered indexes, execution plans, ACID transactions, and backup strategies.'
    ],
    azure: [
        'Understand core Microsoft Azure cloud models (IaaS, PaaS, SaaS), regions, availability zones, and Resource Groups.',
        'Configure Azure App Services, Virtual Machines, Blob Storage tiers, Azure SQL Database, and Virtual Networks securely.',
        'Implement Azure Entra ID, Role-Based Access Control (RBAC), Key Vault secrets, monitoring, and cloud cost governance.'
    ],
    seo: [
        'Audit technical SEO foundations including robots.txt, XML sitemaps, canonical tags, HTTP status codes, and crawlability.',
        'Optimize on-page search relevance with semantic HTML5 headings, title tags, meta descriptions, and logical internal linking.',
        'Improve discoverability using valid Schema.org JSON-LD structured data, Core Web Vitals performance tuning, and search analytics.'
    ],
    'material-ui': [
        'Compose accessible React interfaces using Material UI (MUI) core components, layout primitives, dialogs, and form controls.',
        'Build responsive multi-column layouts using MUI Grid, Stack, Box, and breakpoint tokens across mobile and desktop viewports.',
        'Customize visual systems cleanly with ThemeProvider palettes, typography tokens, dark mode variables, and the sx prop.'
    ],
    nodejs: [
        'Master Node.js runtime fundamentals including the event loop, non-blocking async I/O, modules, streams, and environment config.',
        'Architect clean Express.js REST APIs with modular routers, middleware pipelines, request validation, and centralized error handling.',
        'Secure and connect Node.js backends to MongoDB and relational databases with JWT authentication, rate limiting, and CORS.'
    ],
    excel: [
        'Write accurate Microsoft Excel formulas using absolute/relative cell references, logical IF/AND/OR checks, and text functions.',
        'Retrieve and reconcile structured datasets using VLOOKUP, XLOOKUP, INDEX/MATCH, SUMIFS, and COUNTIFS functions.',
        'Summarize business data quickly with PivotTables, conditional formatting, charts, sorting, and data validation rules.'
    ],
    'power-bi': [
        'Clean, merge, pivot, and transform raw source datasets inside Power Query Editor using reproducible ETL query steps.',
        'Design clean star-schema data models with fact/dimension tables, cardinality rules, and unambiguous filter propagation.',
        'Author accurate DAX measures and calculated columns using CALCULATE, time intelligence, and interactive report visuals.'
    ],
    csharp: [
        'Model maintainable .NET applications using C# classes, structs, records, interfaces, inheritance, and polymorphism.',
        'Transform data cleanly with generic collections (List<T>, Dictionary<K,V>), LINQ queries, lambda expressions, and deferred execution.',
        'Write resilient C# services using try/catch/finally, custom exceptions, IDisposable patterns, and async/await Task workflows.'
    ]
};

export default function TechnologyDetail() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const seoConfig = getTechnologySeoBySlug(slug);
    const geoGuide = seoConfig ? getTechnologyGeoGuide(seoConfig.slug) : null;

    const [matchingCategories, setMatchingCategories] = useState([]);
    const [availableCategories, setAvailableCategories] = useState([]);
    const [sessionsByCategory, setSessionsByCategory] = useState({});
    const [loadingQuizzes, setLoadingQuizzes] = useState(true);
    const [hasLoadedCategories, setHasLoadedCategories] = useState(false);
    const [categoryLoadError, setCategoryLoadError] = useState(null);
    const hasPublishedQuizzes = matchingCategories.length > 0;
    const noAvailableQuizzes = hasLoadedCategories && !categoryLoadError && !hasPublishedQuizzes;

    const noQuizTitle = seoConfig
        ? (`${seoConfig.name}: Free Interactive Coding Games & Guides`.length <= 60
            ? `${seoConfig.name}: Free Interactive Coding Games & Guides`
            : `${seoConfig.name}: Free Interactive Practice`)
        : '';

    const techFaqs = seoConfig ? [
        ...(Array.isArray(geoGuide?.commonQuestions) ? geoGuide.commonQuestions : []),
        ...(getTechnologyFaqs(seoConfig.slug, seoConfig.name) || [])
    ] : null;

    usePageSeo({
        title: !seoConfig
            ? SEO_PAGES_CONFIG.technologies.title
            : noAvailableQuizzes
                ? noQuizTitle
                : categoryLoadError
                    ? `${seoConfig.name} Quiz Availability | Hangbug`
                    : seoConfig.title,
        description: !seoConfig
            ? 'Practice programming quizzes and interactive coding games on Hangbug.'
            : categoryLoadError
                ? `Quiz availability for ${seoConfig.name} could not be verified right now.`
                : noAvailableQuizzes
                ? `Explore ${seoConfig.name} coding games and guides. No published quiz questions are currently available in this track.`
                : seoConfig.description,
        canonicalPath: seoConfig ? seoConfig.path : undefined,
        noindex: !seoConfig || (hasLoadedCategories && !hasPublishedQuizzes),
        disableStructuredData: !seoConfig,
        ogImageAlt: seoConfig ? seoConfig.imageAlt : 'Hangbug Technology Quiz & Practice Track',
        schemaType: 'WebPage',
        dateModified: geoGuide?.lastUpdated || undefined,
        faqs: seoConfig && !noAvailableQuizzes && !categoryLoadError ? techFaqs : null,
        course: seoConfig && !noAvailableQuizzes && !categoryLoadError ? {
            name: `${seoConfig.name} Interactive Practice Track`,
            description: seoConfig.description,
            url: seoConfig.path,
            educationalLevel: 'Beginner to Intermediate',
            about: seoConfig.name,
            teaches: Array.isArray(seoConfig.h3s) ? seoConfig.h3s : []
        } : null,
        breadcrumbs: seoConfig ? [
            { name: 'Home', path: '/' },
            { name: 'Technologies', path: '/technologies' },
            { name: seoConfig.name, path: seoConfig.path }
        ] : undefined
    });

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    useEffect(() => {
        if (!seoConfig) {
            setLoadingQuizzes(false);
            return;
        }

        let isMounted = true;
        const loadQuizData = async () => {
            setLoadingQuizzes(true);
            setHasLoadedCategories(false);
            setCategoryLoadError(null);
            try {
                const res = await axios.get('/categories');
                const list = Array.isArray(res.data)
                    ? res.data
                    : Array.isArray(res.data?.categories)
                    ? res.data.categories
                    : [];

                if (!isMounted) return;
                setAvailableCategories(list);
                const matchNames = seoConfig.categoryMatcher || [seoConfig.name];
                const matched = list.filter(cat => {
                    return hasPublishedCategory([cat], matchNames);
                });

                setMatchingCategories(matched);

                const sessionMap = {};
                await Promise.all(
                    matched.map(async (cat) => {
                        try {
                            const sRes = await axios.get(`/questions/sessions?category=${encodeURIComponent(cat.name)}`);
                            if (Array.isArray(sRes.data) && sRes.data.length > 0) {
                                sessionMap[cat.name] = sRes.data;
                            } else {
                                sessionMap[cat.name] = [{ session: 1, count: cat.questionCount || 0 }];
                            }
                        } catch {
                            sessionMap[cat.name] = [{ session: 1, count: cat.questionCount || 0 }];
                        }
                    })
                );

                if (isMounted) {
                    setSessionsByCategory(sessionMap);
                    const totalQ = matched.reduce((sum, c) => sum + Number(c.questionCount || 0), 0);
                    const totalSess = Object.values(sessionMap).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
                    trackTechnologyView({
                        technology: seoConfig.name,
                        slug: seoConfig.slug,
                        pagePath: seoConfig.path,
                        source: 'technology_detail',
                        questionCount: totalQ,
                        sessionCount: totalSess
                    });
                }
            } catch (error) {
                console.error('[Technology Availability Fetch Error]:', error);
                if (isMounted) {
                    setAvailableCategories([]);
                    setMatchingCategories([]);
                    setCategoryLoadError(error);
                }
            } finally {
                if (isMounted) {
                    setHasLoadedCategories(true);
                    setLoadingQuizzes(false);
                }
            }
        };

        loadQuizData();
        return () => {
            isMounted = false;
        };
    }, [seoConfig]);

    if (!seoConfig) {
        return <NotFound />;
    }

    // Canonical redirect for legacy / alias technology slugs (e.g. /technologies/reactjs -> /technologies/react)
    if (slug !== seoConfig.slug) {
        return <Navigate to={seoConfig.path} replace />;
    }

    const techGameEntries =
        seoConfig.slug === 'programming-fundamentals'
            ? FALLBACK_TECHNOLOGIES.filter(t => t.categorySlug === 'programming-fundamentals')
            : FALLBACK_TECHNOLOGIES.filter(t => t.slug === seoConfig.slug);

    const supportedGameSlugs = Array.from(
        new Set(techGameEntries.flatMap(t => t.supportedGames || []))
    );

    const effectiveGameSlugs = supportedGameSlugs.length > 0
        ? supportedGameSlugs
        : ['code-puzzle', 'find-the-bug', 'output-predictor', 'code-typing', 'syntax-typing', 'speed-typing'];

    const supportedGames = FALLBACK_GAMES.filter(g => effectiveGameSlugs.includes(g.slug));
    const defaultGameTechParam =
        seoConfig.slug === 'programming-fundamentals' ? 'programming-logic' : seoConfig.slug;

    const availableTechnologySlugs = TECHNOLOGY_SEO_SLUGS.filter(technologySlug => {
        const technologyConfig = SEO_PAGES_CONFIG[technologySlug];
        return hasPublishedCategory(
            availableCategories,
            technologyConfig?.categoryMatcher || [technologyConfig?.name]
        );
    });
    const availableInternalLinks = seoConfig.internalLinks.filter(link => {
        const pathMatch = link.to.match(/^\/technologies\/([^/?#]+)/);
        if (!pathMatch) return true;
        const linkedConfig = getTechnologySeoBySlug(pathMatch[1]);
        return linkedConfig && hasPublishedCategory(
            availableCategories,
            linkedConfig.categoryMatcher || [linkedConfig.name]
        );
    });

    const topicBullets = TOPIC_DETAILS[seoConfig.slug] || [];

    const handleStartSession = (categoryName, sessionNumber, sessionTitle = '') => {
        navigate('/quiz/start', {
            state: {
                category: categoryName,
                language: categoryName,
                session: sessionNumber,
                ...(sessionTitle && sessionTitle !== `Session ${sessionNumber}` ? { sessionTitle } : {})
            }
        });
    };

    return (
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col transition-colors duration-300">
            <Navbar />

            <main className="flex-1 pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full space-y-10" data-adsense-content="published">
                {/* Breadcrumb / Back Navigation */}
                <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-2 text-xs font-semibold text-[var(--foreground-muted)]">
                    <Link to="/" className="hover:text-[#193D35] transition-colors">Home</Link>
                    <span>/</span>
                    <Link to="/technologies" className="hover:text-[#193D35] transition-colors">Technologies</Link>
                    <span>/</span>
                    <span className="text-[var(--foreground)]">{seoConfig.name}</span>
                </nav>

                {/* Hero Section with Single Clear H1, Intro Content, and Descriptive Image Alt */}
                <section className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-5 sm:p-10 shadow-sm relative overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-8 space-y-4">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3E5C5] text-[#193D35] text-xs font-bold border border-[#E2D0A6]">
                                <Sparkles size={13} />
                                <span>{seoConfig.categoryLabel}</span>
                            </div>

                            <h1 className="text-2xl sm:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight leading-tight">
                                {noAvailableQuizzes
                                    ? `Explore ${seoConfig.name} Coding Games & Guides`
                                    : categoryLoadError
                                        ? `Checking ${seoConfig.name} Quiz Availability`
                                    : seoConfig.h1}
                            </h1>

                            <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed max-w-2xl">
                                {seoConfig.introContent}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Link
                                    to={`/games?tech=${defaultGameTechParam}`}
                                    className="btn-primary text-xs sm:text-sm py-2.5 px-5 rounded-2xl shadow-xs inline-flex items-center gap-2"
                                >
                                    <Gamepad2 size={15} /> Practice {seoConfig.name} Games
                                </Link>
                                <Link
                                    to="/technologies"
                                    className="btn-secondary text-xs sm:text-sm py-2.5 px-5 rounded-2xl inline-flex items-center gap-2"
                                >
                                    <Layers size={15} /> All Technology Quizzes
                                </Link>
                                <Link
                                    to="/certificate/view"
                                    rel="nofollow"
                                    className="text-xs font-semibold text-[#193D35] dark:text-emerald-400 hover:underline px-2 py-1"
                                >
                                    How Completion Certificates Work →
                                </Link>
                            </div>
                        </div>

                        {/* Visual Feature Card with Descriptive Image Alt Text */}
                        <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--muted-bg)] border border-[var(--card-border)] text-center space-y-3">
                            <div className="w-16 h-16 rounded-2xl bg-[#193D35]/10 dark:bg-emerald-500/15 border border-[#193D35]/20 flex items-center justify-center shadow-xs">
                                <TechIcon slug={defaultGameTechParam} className="w-8 h-8" />
                            </div>
                            <img
                                src="/favicon.png"
                                alt={seoConfig.imageAlt}
                                className="w-8 h-8 object-contain opacity-90"
                                width="32"
                                height="32"
                                loading="lazy"
                                decoding="async"
                            />
                            <p className="text-xs font-bold text-[var(--foreground)]">
                                {seoConfig.name} Skill Practice
                            </p>
                            <p className="text-[11px] text-[var(--foreground-muted)]">
                                {supportedGames.length} Interactive Coding & Typing Games · Instant Answer Feedback
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section 1: H2 + H3 Subtopics Covered */}
                <section className="space-y-5">
                    <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                        {seoConfig.h2s[0]}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {seoConfig.h3s.map((h3Title, idx) => (
                            <div
                                key={h3Title}
                                className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-5 space-y-2.5 shadow-2xs"
                            >
                                <div className="w-9 h-9 rounded-xl bg-[#193D35] text-white flex items-center justify-center font-bold text-xs">
                                    0{idx + 1}
                                </div>
                                <h3 className="text-sm sm:text-base font-display font-bold text-[var(--foreground)]">
                                    {h3Title}
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    {topicBullets[idx] ||
                                        `Practice real-world ${seoConfig.name} syntax, edge cases, and problem-solving patterns with immediate verification.`}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Section 2: H2 Available Quiz Sessions (Truthful to Live Database) */}
                <section className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                                {seoConfig.h2s[1]}
                            </h2>
                            <p className="text-xs sm:text-sm text-[var(--foreground-muted)] mt-1">
                                Take session-based assessments with immediate answer locking, explanations, and progress saving.
                            </p>
                        </div>
                        <Link
                            to="/technologies"
                            className="text-xs font-bold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                        >
                            View Full Quiz Directory <ArrowRight size={13} />
                        </Link>
                    </div>

                    {/* Concise Quiz Expectations Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] text-xs text-[var(--foreground-muted)]">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 size={15} className="text-[#193D35] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                            <span><strong className="text-[var(--foreground)]">Instant Feedback:</strong> Answers lock with explanations</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Layers size={15} className="text-[#193D35] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                            <span><strong className="text-[var(--foreground)]">Save &amp; Resume:</strong> Continue across web &amp; Android</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Award size={15} className="text-[#193D35] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                            <span><strong className="text-[var(--foreground)]">Certificates:</strong> Unlock at 80%+ passing score</span>
                        </div>
                    </div>

                    {loadingQuizzes ? (
                        <div className="py-8 flex items-center justify-center gap-2 text-xs text-[var(--foreground-muted)]">
                            <Loader2 size={18} className="animate-spin text-[#193D35]" />
                            <span>Checking active {seoConfig.name} quiz sessions...</span>
                        </div>
                    ) : matchingCategories.length > 0 ? (
                        <div className="space-y-4">
                            {matchingCategories.map((cat) => {
                                const sessions = sessionsByCategory[cat.name] || [{ session: 1, count: cat.questionCount || 0 }];
                                return (
                                    <div
                                        key={cat.id || cat.name}
                                        className="p-5 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] space-y-3"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div>
                                                <h3 className="text-base font-display font-bold text-[var(--foreground)]">
                                                    {cat.name} Assessment Track
                                                </h3>
                                                <p className="text-xs text-[var(--foreground-muted)]">
                                                    {cat.questionCount} live questions across {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleStartSession(cat.name, 'all')}
                                                className="btn-primary text-xs py-2 px-4 rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                                            >
                                                <Play size={13} /> Start Complete Track
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                                            {sessions.map((s) => (
                                                <button
                                                    key={`${cat.name}-s-${s.session}`}
                                                    type="button"
                                                    onClick={() => handleStartSession(cat.name, s.session, s.title)}
                                                    className="p-3 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] text-left transition-all cursor-pointer flex items-center justify-between gap-2"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-bold text-[var(--foreground)]">Session {s.session}</p>
                                                        {s.title && s.title !== `Session ${s.session}` && (
                                                            <p className="text-[10px] text-[var(--foreground)] font-medium truncate">{s.title}</p>
                                                        )}
                                                        <p className="text-[10px] text-[var(--foreground-muted)]">{s.count} Questions</p>
                                                    </div>
                                                    <Play size={12} className="text-[#193D35] shrink-0" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p-5 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <h3 className="text-sm font-display font-bold text-[var(--foreground)]">
                                    {categoryLoadError
                                        ? `Unable to verify ${seoConfig.name} quiz availability right now`
                                        : `No published ${seoConfig.name} quiz questions right now`}
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed max-w-2xl">
                                    {categoryLoadError
                                        ? 'Please try again later or view the Technologies page for current track availability.'
                                        : 'This technology does not currently have a published quiz track. Browse Hangbug coding games or return to the Technologies page to see tracks with published questions.'}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                {(() => {
                                    const guideMeta = resolveGameTechnologyGuide(seoConfig.slug, seoConfig.name);
                                    return (
                                        <>
                                            <Link
                                                to={guideMeta.blogTo}
                                                className="btn-primary text-xs py-2.5 px-4 rounded-xl"
                                            >
                                                Read {guideMeta.blogLabel}
                                            </Link>
                                            <Link
                                                to={`/games/${supportedGames[0]?.slug || 'code-puzzle'}?tech=${defaultGameTechParam}`}
                                                className="btn-secondary text-xs py-2.5 px-4 rounded-xl"
                                            >
                                                Launch Top Game
                                            </Link>
                                        </>
                                    );
                                })()}
                            </div>
                        </div>
                    )}
                </section>

                {/* Section 3: H2 Interactive Coding & Typing Games for this Technology */}
                <section className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                                {seoConfig.h2s[2]}
                            </h2>
                            <p className="text-xs sm:text-sm text-[var(--foreground-muted)] mt-0.5">
                                Practice {seoConfig.name} syntax, debugging, and code arrangement directly in your browser.
                            </p>
                        </div>
                        <Link
                            to="/games"
                            className="text-xs font-bold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                        >
                            Browse All Developer Games <ArrowRight size={13} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {supportedGames.slice(0, 6).map((game) => (
                            <Link
                                key={game.slug}
                                to={`/games/${game.slug}?tech=${defaultGameTechParam}`}
                                className="bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] rounded-2xl p-5 flex flex-col justify-between gap-3 transition-all hover:shadow-md group"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F3E5C5] text-[#193D35] border border-[#E2D0A6]">
                                            {game.category}
                                        </span>
                                        <span className="text-[10px] font-semibold text-[var(--foreground-muted)]">
                                            {game.difficulty}
                                        </span>
                                    </div>
                                    <h3 className="text-base font-display font-bold text-[var(--foreground)] group-hover:text-[#193D35] transition-colors">
                                        {seoConfig.name} {game.title}
                                    </h3>
                                    <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                        {game.description}
                                    </p>
                                </div>
                                <div className="pt-2 border-t border-[var(--card-border)] flex items-center justify-between text-xs font-bold text-[#193D35] dark:text-emerald-400">
                                    <span>Play Challenge</span>
                                    <ArrowRight size={13} />
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Section 3.2: Comprehensive AI-Readable Technology Study Guide */}
                {geoGuide && (
                    <article aria-labelledby="tech-guide-heading" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 space-y-8 shadow-xs">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--card-border)] pb-5">
                            <div className="space-y-1.5 max-w-3xl">
                                <h2 id="tech-guide-heading" className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                                    What is {geoGuide.name}? Complete Learning Overview
                                </h2>
                                <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                                    {geoGuide.introduction}
                                </p>
                            </div>
                            <span className="text-[11px] font-semibold text-[var(--foreground-muted)] shrink-0">
                                Updated: <time dateTime={geoGuide.lastUpdated}>December 2, 2026</time>
                            </span>
                        </div>

                        {/* Definition & Use Cases */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-5 rounded-2xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] space-y-2">
                                <h3 className="text-sm sm:text-base font-display font-bold text-[var(--foreground)]">
                                    Short Definition
                                </h3>
                                <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                                    {geoGuide.whatItIs}
                                </p>
                            </div>
                            <div className="p-5 rounded-2xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] space-y-2">
                                <h3 className="text-sm sm:text-base font-display font-bold text-[var(--foreground)]">
                                    What {geoGuide.name} Is Used For
                                </h3>
                                <ul className="space-y-1.5 text-xs text-[var(--foreground-muted)] list-disc pl-4 leading-relaxed">
                                    {geoGuide.whatItIsUsedFor.map((useCase) => (
                                        <li key={useCase}>{useCase}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Important Concepts Table */}
                        {Array.isArray(geoGuide.importantConcepts) && geoGuide.importantConcepts.length > 0 && (
                            <div className="space-y-3">
                                <h3 className="text-base sm:text-lg font-display font-bold text-[var(--foreground)]">
                                    Important {geoGuide.name} Concepts Reference
                                </h3>
                                <div className="overflow-x-auto rounded-2xl border border-[var(--card-border)]">
                                    <table className="w-full text-left border-collapse text-xs">
                                        <thead className="bg-[var(--muted-bg)]/70">
                                            <tr>
                                                <th className="px-4 py-2.5 font-bold text-[var(--foreground)] border-b border-[var(--card-border)]">Concept</th>
                                                <th className="px-4 py-2.5 font-bold text-[var(--foreground)] border-b border-[var(--card-border)]">Clear Explanation</th>
                                                <th className="px-4 py-2.5 font-bold text-[var(--foreground)] border-b border-[var(--card-border)]">Example / Pattern</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[var(--card-border)]/70 text-[var(--foreground-muted)]">
                                            {geoGuide.importantConcepts.map((item) => (
                                                <tr key={item.concept}>
                                                    <th scope="row" className="px-4 py-3 font-semibold text-[var(--foreground)] align-top whitespace-nowrap">
                                                        {item.concept}
                                                    </th>
                                                    <td className="px-4 py-3 leading-relaxed align-top">
                                                        {item.definition}
                                                    </td>
                                                    <td className="px-4 py-3 align-top">
                                                        <code className="text-[11px] font-mono bg-[var(--muted-bg)] px-2 py-0.5 rounded border border-[var(--card-border)] text-[var(--foreground)]">
                                                            {item.example}
                                                        </code>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Learning Objectives & Quiz Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2.5">
                                <h3 className="text-base font-display font-bold text-[var(--foreground)]">
                                    Learning Objectives
                                </h3>
                                <ul className="space-y-2 text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    {geoGuide.learningObjectives.map((obj) => (
                                        <li key={obj} className="flex items-start gap-2">
                                            <CheckCircle2 size={14} className="text-[#193D35] dark:text-emerald-400 shrink-0 mt-0.5" />
                                            <span>{obj}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="p-5 rounded-2xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] space-y-2.5">
                                <h3 className="text-base font-display font-bold text-[var(--foreground)]">
                                    {geoGuide.name} Quiz &amp; Assessment Information
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                    {geoGuide.quizInfo}
                                </p>
                            </div>
                        </div>

                        {/* Common Technical Programming Questions */}
                        {Array.isArray(geoGuide.commonQuestions) && geoGuide.commonQuestions.length > 0 && (
                            <div className="space-y-3">
                                <h3 className="text-base sm:text-lg font-display font-bold text-[var(--foreground)]">
                                    Common {geoGuide.name} Programming Questions &amp; Answers
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {geoGuide.commonQuestions.map((qa) => (
                                        <div
                                            key={qa.question}
                                            className="p-4 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] space-y-1.5"
                                        >
                                            <h4 className="text-xs sm:text-sm font-bold text-[var(--foreground)]">
                                                {qa.question}
                                            </h4>
                                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                                {qa.answer}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Official Documentation References */}
                        {Array.isArray(geoGuide.references) && geoGuide.references.length > 0 && (
                            <div className="pt-4 border-t border-[var(--card-border)] space-y-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                                    Reliable Documentation &amp; Official References
                                </h3>
                                <ul className="flex flex-wrap gap-3 text-xs">
                                    {geoGuide.references.map((ref) => (
                                        <li key={ref.url}>
                                            <a
                                                href={ref.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] hover:border-[#193D35] font-semibold text-[#193D35] dark:text-emerald-400 transition-colors"
                                            >
                                                <span>{ref.title}</span>
                                                <span className="text-[10px] text-[var(--foreground-muted)] font-normal">({ref.publisher})</span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </article>
                )}

                {/* Section 3.4: Direct-Answer Q&A Guides for this Technology Track */}
                {(() => {
                    const trackQuestions = getAeoQuestionsByTrack(seoConfig.slug);
                    if (!trackQuestions || trackQuestions.length === 0) return null;
                    return (
                        <section className="space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)]">
                                        {seoConfig.name} Direct-Answer Study Questions
                                    </h2>
                                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] mt-0.5">
                                        Review concise definitions, comparison tables, and code snippets before starting a {seoConfig.name} session.
                                    </p>
                                </div>
                                <Link
                                    to={`/questions?track=${encodeURIComponent(trackQuestions[0].trackId)}`}
                                    className="text-xs font-bold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                                >
                                    All {seoConfig.name} Q&amp;A Guides <ArrowRight size={13} />
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {trackQuestions.slice(0, 3).map((q) => (
                                    <Link
                                        key={q.slug}
                                        to={`/questions/${q.slug}`}
                                        className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] dark:hover:border-emerald-400 transition-all flex flex-col justify-between gap-2.5 group"
                                    >
                                        <div className="space-y-1.5">
                                            <h3 className="text-sm font-display font-bold text-[var(--foreground)] group-hover:text-[#193D35] dark:group-hover:text-emerald-400 leading-snug">
                                                {q.question}
                                            </h3>
                                            <p className="text-xs text-[var(--foreground-muted)] line-clamp-3 leading-relaxed">
                                                {q.directAnswer}
                                            </p>
                                        </div>
                                        <span className="text-[11px] font-bold text-[#193D35] dark:text-emerald-400">
                                            Read direct answer →
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    );
                })()}

                {/* Dedicated Monetag / AdSense Ad Space */}
                <MonetagAdSpace slot="technology-detail" />

                {/* Section 3.5: Unique Track-Specific FAQs */}
                <FaqSection
                    id={`tech-faq-${seoConfig.slug}`}
                    title={`${seoConfig.name} Practice FAQs & Study Path`}
                    subtitle={`Practical answers tailored specifically to ${seoConfig.name} quiz sessions, hands-on games, and study resources.`}
                    faqs={getTechnologyFaqs(
                        seoConfig.slug,
                        seoConfig.name,
                        resolveGameTechnologyGuide(seoConfig.slug, seoConfig.name)
                    )}
                    footerLink={{ label: 'Browse All Programming Q&A', to: '/questions' }}
                />

                {/* Section 4: H2 Internal Links & Related Technology Tracks */}
                <section className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 space-y-4">
                    <h2 className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)]">
                        {seoConfig.h2s[3]}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)]">
                        Explore related coding quizzes, interactive games, and completion certificate resources across HangBug:
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                        {availableInternalLinks.map((link) => (
                            <Link
                                key={link.to + link.label}
                                to={link.to}
                                className="px-3.5 py-2 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] hover:border-[#193D35] text-xs font-semibold text-[var(--foreground)] hover:text-[#193D35] transition-all inline-flex items-center gap-1.5"
                            >
                                <span>{link.label}</span>
                                <ArrowRight size={12} />
                            </Link>
                        ))}
                    </div>

                    <div className="pt-4 border-t border-[var(--card-border)]">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)] mb-2.5">
                            All Featured Technology Quiz Tracks
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {availableTechnologySlugs.map((tSlug) => {
                                const item = SEO_PAGES_CONFIG[tSlug];
                                const isCurrent = tSlug === seoConfig.slug;
                                return (
                                    <Link
                                        key={tSlug}
                                        to={item.path}
                                        className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                                            isCurrent
                                                ? 'bg-[#193D35] text-white border-[#193D35]'
                                                : 'bg-[var(--card-bg)] text-[var(--foreground-muted)] border-[var(--card-border)] hover:text-[var(--foreground)]'
                                        }`}
                                    >
                                        {item.name} Quizzes
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
