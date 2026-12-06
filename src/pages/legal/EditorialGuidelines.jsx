import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowLeft,
    BookOpenCheck,
    CheckCircle2,
    ExternalLink,
    FileCheck2,
    Mail,
    ShieldCheck,
    Sparkles
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import usePageSeo from '../../hooks/usePageSeo';
import { BRAND_KNOWLEDGE, OFFICIAL_BRAND_DESCRIPTION } from '../../config/brandEntity';
import { SEO_PAGES_CONFIG } from '../../config/seoPagesConfig';

const REFERENCE_GROUPS = [
    {
        label: 'HTML, CSS & Web Standards',
        refs: [
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.HTML || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.CSS || [])
        ]
    },
    {
        label: 'JavaScript, React & Node.js',
        refs: [
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.JavaScript || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.React || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory['Node.js'] || [])
        ]
    },
    {
        label: 'PHP, Laravel & Databases',
        refs: [
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.PHP || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.Laravel || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.MySQL || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory['SQL Server'] || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.MongoDB || [])
        ]
    },
    {
        label: 'Flutter, Dart, Python, C# & Cloud',
        refs: [
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.Flutter || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory['C#'] || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory.Python || []),
            ...(BRAND_KNOWLEDGE.externalReferencesByCategory['Cloud & DevOps'] || [])
        ]
    }
];

function dedupeRefs(refs) {
    const seen = new Set();
    return refs.filter(ref => {
        if (!ref?.url || seen.has(ref.url)) return false;
        seen.add(ref.url);
        return true;
    });
}

export default function EditorialGuidelines() {
    usePageSeo({
        title: SEO_PAGES_CONFIG.editorialGuidelines.title,
        description: SEO_PAGES_CONFIG.editorialGuidelines.description,
        canonicalPath: '/editorial-guidelines',
        schemaType: 'WebPage',
        dateModified: BRAND_KNOWLEDGE.lastUpdated,
        breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Editorial Guidelines', path: '/editorial-guidelines' }
        ]
    });

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col transition-colors duration-300">
            <Navbar />

            <main id="main-content" className="flex-1 pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-8">
                <div>
                    <Link to="/about" className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--foreground-muted)] hover:text-[#193D35] dark:hover:text-emerald-400 transition-colors">
                        <ArrowLeft size={14} /> Back to About Hangbug
                    </Link>
                </div>

                {/* Header */}
                <header className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-10 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3E5C5] text-[#193D35] text-xs font-bold border border-[#E2D0A6]">
                            <BookOpenCheck size={14} /> Content Quality &amp; Transparency
                        </span>
                        <span className="text-xs font-semibold text-[var(--foreground-muted)]">
                            Last updated: <time dateTime={BRAND_KNOWLEDGE.lastUpdated}>December 4, 2026</time>
                        </span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight leading-tight">
                        Hangbug Editorial Guidelines &amp; Educational Content Standards
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                        {OFFICIAL_BRAND_DESCRIPTION}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                        These guidelines explain how the Hangbug team authors, reviews, cites, and maintains tutorials, programming quizzes, and interactive coding challenges so students and developers know exactly how our educational material is produced.
                    </p>
                </header>

                {/* 1. Authorship */}
                <section aria-labelledby="authorship-heading" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
                    <h2 id="authorship-heading" className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)] flex items-center gap-2">
                        <ShieldCheck size={18} className="text-[#193D35] dark:text-emerald-400 shrink-0" />
                        1. Authorship &amp; Honest Attribution
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                        Educational articles and technical study guides on Hangbug are created and maintained by the <strong>{BRAND_KNOWLEDGE.editorialStandards.defaultAuthorName}</strong> unless attributed to a verified named contributor.
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                        We never fabricate fictional author biographies, invented academic titles, unverified awards, fake user reviews, or non-existent partnerships. Every claim on Hangbug reflects the live production application.
                    </p>
                </section>

                {/* 2. Technical Review */}
                <section aria-labelledby="review-heading" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                    <h2 id="review-heading" className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)] flex items-center gap-2">
                        <FileCheck2 size={18} className="text-[#193D35] dark:text-emerald-400 shrink-0" />
                        2. Technical Accuracy, Code Review &amp; Content Updates
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                        {BRAND_KNOWLEDGE.editorialStandards.reviewProcessSummary}
                    </p>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--foreground-muted)]">
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 size={16} className="text-[#193D35] dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span><strong>Syntax &amp; Behavior Verification:</strong> Code examples in tutorials and coding challenges are checked for valid syntax, realistic idioms, and predictable outputs.</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 size={16} className="text-[#193D35] dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span><strong>Visible Publish &amp; Update Dates:</strong> Tutorials display both initial publication dates and updated timestamps whenever technical revisions are made.</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 size={16} className="text-[#193D35] dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span><strong>Truthful Feature &amp; Track Scope:</strong> We only advertise active quiz tracks with published questions, live coding games, and working features. Empty or upcoming quiz categories are clearly distinguished from published tracks.</span>
                        </li>
                    </ul>
                </section>

                {/* 3. Official Documentation References */}
                <section aria-labelledby="references-heading" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                    <h2 id="references-heading" className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)] flex items-center gap-2">
                        <Sparkles size={18} className="text-[#193D35] dark:text-emerald-400 shrink-0" />
                        3. Official Documentation &amp; Primary External References
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                        Rather than relying on unverified summaries, Hangbug study guides and explanations align with primary official language specifications, framework manuals, and open web standards:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {REFERENCE_GROUPS.map(group => (
                            <div key={group.label} className="p-4 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] space-y-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">
                                    {group.label}
                                </h3>
                                <ul className="space-y-1.5 text-xs">
                                    {dedupeRefs(group.refs).map(ref => (
                                        <li key={ref.url}>
                                            <a
                                                href={ref.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 font-semibold text-[#193D35] dark:text-emerald-400 hover:underline"
                                            >
                                                <span>{ref.title}</span>
                                                <ExternalLink size={11} aria-hidden="true" />
                                            </a>
                                            <span className="text-[var(--foreground-muted)]"> — {ref.publisher}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 4. Quiz & Certificate Standards */}
                <section aria-labelledby="quiz-standards-heading" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
                    <h2 id="quiz-standards-heading" className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)]">
                        4. Quiz Questions &amp; Score-Based Certificate Transparency
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                        Multiple-choice quiz items are structured around a single unambiguous correct answer paired with concise reasoning so learners understand <em>why</em> an option is correct.
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                        Where certificates are currently enabled, achieving the configured passing score ({BRAND_KNOWLEDGE.certificateFunctionality.defaultPassingThresholdPercent}% by default) generates a Hangbug score-based completion certificate with a unique verification ID (<code className="font-mono text-xs">{BRAND_KNOWLEDGE.certificateFunctionality.verificationIdFormat}</code>) and public lookup link. Hangbug certificates document quiz completion on the platform and are not externally accredited academic degrees or third-party vendor certifications.
                    </p>
                </section>

                {/* 5. Corrections & Contact */}
                <section aria-labelledby="corrections-heading" className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                    <h2 id="corrections-heading" className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)]">
                        5. Corrections, Feedback &amp; Contact
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                        Programming languages and frameworks evolve continuously. If you find an outdated API example, a typo, or an unclear quiz explanation, please let us know so we can review and update it promptly.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Link to="/contact" className="btn-primary text-xs py-2.5 px-5 rounded-xl">
                            Report a Correction
                        </Link>
                        <a
                            href={`mailto:${BRAND_KNOWLEDGE.contact.supportEmail}`}
                            className="btn-secondary text-xs py-2.5 px-4 rounded-xl inline-flex items-center gap-2"
                        >
                            <Mail size={14} /> {BRAND_KNOWLEDGE.contact.supportEmail}
                        </a>
                        <Link to="/blog" className="text-xs font-semibold text-[#193D35] dark:text-emerald-400 hover:underline px-2">
                            Browse Tutorials &amp; Topic Hubs →
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
