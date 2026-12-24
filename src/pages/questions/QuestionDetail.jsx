import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    Code2,
    Gamepad2,
    BookOpen,
    Sparkles,
    Lightbulb,
    MessageSquareText
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import MonetagAdSpace from '../../components/MonetagAdSpace';
import NotFound from '../NotFound';
import usePageSeo from '../../hooks/usePageSeo';
import { getAeoQuestionBySlug, getRelatedAeoQuestions } from '../../services/aeoContent';

function QuestionCodeBlock({ codeExample }) {
    const [copied, setCopied] = useState(false);

    if (!codeExample || !codeExample.code) return null;

    const handleCopy = () => {
        try {
            navigator.clipboard.writeText(codeExample.code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Ignore clipboard errors in restricted environments
        }
    };

    return (
        <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                Code Example: {codeExample.title}
            </h2>
            <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-lg font-mono text-xs">
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-slate-400">
                    <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                        {codeExample.language || 'code'}
                    </span>
                    <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors text-[11px] cursor-pointer"
                    >
                        {copied ? (
                            <>
                                <Check size={12} className="text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                            </>
                        ) : (
                            <>
                                <Copy size={12} />
                                <span>Copy</span>
                            </>
                        )}
                    </button>
                </div>
                <pre className="p-4 overflow-x-auto text-slate-100 leading-relaxed">
                    <code>{codeExample.code}</code>
                </pre>
            </div>
            {codeExample.output && (
                <div className="p-3.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] text-xs text-[var(--foreground-muted)]">
                    <strong className="text-[var(--foreground)]">Expected Output / Result: </strong>
                    <span className="whitespace-pre-line font-mono text-[11px]">{codeExample.output}</span>
                </div>
            )}
        </section>
    );
}

export default function QuestionDetail() {
    const { slug } = useParams();
    const questionObj = getAeoQuestionBySlug(slug);
    const relatedQuestions = questionObj ? getRelatedAeoQuestions(questionObj, 4) : [];

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    const wordCount = questionObj
        ? [
            questionObj.question,
            questionObj.directAnswer,
            ...(questionObj.keyTakeaways || []),
            ...(questionObj.detailedExplanation || []).flatMap(s => [s.heading, ...(s.paragraphs || [])]),
            questionObj.practicalExample || ''
        ].join(' ').trim().split(/\s+/).filter(Boolean).length
        : 0;

    usePageSeo({
        title: questionObj ? questionObj.seoTitle : 'Programming Q&A — Hangbug',
        description: questionObj ? questionObj.seoDescription : 'Concise programming answers and code examples on Hangbug.',
        canonicalPath: questionObj ? `/questions/${questionObj.slug}` : undefined,
        noindex: !questionObj,
        disableStructuredData: !questionObj,
        ogType: questionObj ? 'article' : 'website',
        ogImageAlt: questionObj ? `${questionObj.question} — Hangbug Programming Q&A` : undefined,
        schemaType: questionObj ? 'Article' : 'WebPage',
        breadcrumbs: questionObj ? [
            { name: 'Home', path: '/' },
            { name: 'Programming Q&A', path: '/questions' },
            { name: questionObj.question, path: `/questions/${questionObj.slug}` }
        ] : undefined,
        article: questionObj ? {
            headline: questionObj.question,
            description: questionObj.seoDescription || questionObj.directAnswer,
            datePublished: questionObj.publishedAt,
            dateModified: questionObj.updatedAt || questionObj.publishedAt,
            articleSection: questionObj.track,
            keywords: questionObj.keywords,
            wordCount
        } : null
    });

    if (!questionObj) {
        return <NotFound />;
    }

    return (
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col transition-colors duration-300">
            <Navbar />

            <main className="flex-1 pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-8">
                {/* Breadcrumbs */}
                <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-2 text-xs font-semibold text-[var(--foreground-muted)]">
                    <Link to="/" className="hover:text-[#193D35] dark:hover:text-emerald-400 transition-colors">Home</Link>
                    <span>/</span>
                    <Link to="/questions" className="hover:text-[#193D35] dark:hover:text-emerald-400 transition-colors">Programming Q&amp;A</Link>
                    <span>/</span>
                    <Link
                        to={`/questions?track=${encodeURIComponent(questionObj.trackId)}`}
                        className="hover:text-[#193D35] dark:hover:text-emerald-400 transition-colors"
                    >
                        {questionObj.track}
                    </Link>
                </nav>

                <article className="space-y-8" data-adsense-content="published">
                    {/* Header + Concise Direct Answer Box (Featured Snippet & Voice Search Target) */}
                    <header className="space-y-5">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                            <span className="px-3 py-1 rounded-full bg-[#F3E5C5] text-[#193D35] border border-[#E2D0A6]">
                                {questionObj.track}
                            </span>
                            <span className="px-2.5 py-1 rounded-full bg-[var(--muted-bg)] text-[var(--foreground-muted)] border border-[var(--card-border)]">
                                {questionObj.difficulty || 'Beginner'}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[var(--foreground-muted)] font-medium">
                                <Clock size={13} aria-hidden="true" />
                                {questionObj.readingTimeMinutes || 4} min read
                            </span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-[var(--foreground)] tracking-tight leading-tight">
                            {questionObj.question}
                        </h1>

                        <section
                            aria-label="Direct Answer"
                            className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#193D35]/10 via-[var(--card-bg)] to-[var(--muted-bg)] border-l-4 border-l-[#193D35] dark:border-l-emerald-400 border border-[var(--card-border)] shadow-xs space-y-2"
                        >
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#193D35] dark:text-emerald-400">
                                <MessageSquareText size={13} aria-hidden="true" />
                                <span>Direct Answer</span>
                            </div>
                            <p className="text-sm sm:text-base text-[var(--foreground)] leading-relaxed font-medium">
                                {questionObj.directAnswer}
                            </p>
                        </section>
                    </header>

                    {/* Key Takeaways */}
                    {Array.isArray(questionObj.keyTakeaways) && questionObj.keyTakeaways.length > 0 && (
                        <section className="p-5 sm:p-6 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-3">
                            <h2 className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)] flex items-center gap-2">
                                <CheckCircle2 size={18} className="text-[#193D35] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                                <span>Key Takeaways</span>
                            </h2>
                            <ul className="space-y-2 text-sm text-[var(--foreground-muted)] leading-relaxed">
                                {questionObj.keyTakeaways.map((point) => (
                                    <li key={point} className="flex items-start gap-2.5">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#193D35] dark:bg-emerald-400 shrink-0" aria-hidden="true" />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Detailed Explanation Sections + Optional Comparison Tables */}
                    {(questionObj.detailedExplanation || []).map((sec) => (
                        <section key={sec.heading} className="space-y-3">
                            <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)]">
                                {sec.heading}
                            </h2>
                            {(sec.paragraphs || []).map((para, idx) => (
                                <p key={idx} className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                                    {para}
                                </p>
                            ))}

                            {sec.comparisonTable && (
                                <div className="my-4 overflow-x-auto rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)]">
                                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                        <thead className="bg-[var(--muted-bg)]/80">
                                            <tr>
                                                {sec.comparisonTable.headers.map((header) => (
                                                    <th
                                                        key={header}
                                                        className="px-4 py-3 font-bold text-[var(--foreground)] border-b border-[var(--card-border)]"
                                                    >
                                                        {header}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sec.comparisonTable.rows.map((row, rIdx) => (
                                                <tr key={rIdx} className="border-b border-[var(--card-border)]/60 last:border-b-0">
                                                    {row.map((cell, cIdx) => (
                                                        <td
                                                            key={cIdx}
                                                            className={`px-4 py-3 text-[var(--foreground-muted)] ${cIdx === 0 ? 'font-semibold text-[var(--foreground)]' : ''}`}
                                                        >
                                                            {cell}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    ))}

                    {/* Practical Example */}
                    {questionObj.practicalExample && (
                        <section className="p-5 sm:p-6 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-2.5">
                            <h2 className="text-lg sm:text-xl font-display font-extrabold text-[var(--foreground)] flex items-center gap-2">
                                <Lightbulb size={18} className="text-[#D19A45] shrink-0" aria-hidden="true" />
                                <span>Practical Real-World Example</span>
                            </h2>
                            <p className="text-sm sm:text-base text-[var(--foreground-muted)] leading-relaxed">
                                {questionObj.practicalExample}
                            </p>
                        </section>
                    )}

                    {/* Code Example */}
                    <QuestionCodeBlock codeExample={questionObj.codeExample} />

                    {/* Practice Links CTA */}
                    {Array.isArray(questionObj.practiceLinks) && questionObj.practiceLinks.length > 0 && (
                        <section className="p-6 sm:p-7 rounded-3xl bg-[#193D35] text-[#FCFAF4] space-y-4 shadow-md">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3E5C5]">
                                <Sparkles size={14} aria-hidden="true" />
                                <span>Apply What You Learned</span>
                            </div>
                            <h2 className="text-xl font-display font-extrabold">
                                Practice {questionObj.track} on Hangbug
                            </h2>
                            <p className="text-xs sm:text-sm text-[#E2ECE8] leading-relaxed">
                                Reinforce this topic with interactive multiple-choice quizzes, live debugging games, and structured developer tutorials.
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                                {questionObj.practiceLinks.map((link) => {
                                    const Icon = link.type === 'game' ? Gamepad2 : link.type === 'tutorial' ? BookOpen : Code2;
                                    return (
                                        <Link
                                            key={link.to + link.label}
                                            to={link.to}
                                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#F3E5C5] hover:text-[#193D35] border border-white/20 text-white text-xs font-bold transition-colors"
                                        >
                                            <Icon size={14} aria-hidden="true" />
                                            <span>{link.label}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {/* Related Questions */}
                    {relatedQuestions.length > 0 && (
                        <section aria-labelledby="related-questions" className="pt-6 border-t border-[var(--card-border)] space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 id="related-questions" className="text-xl font-display font-extrabold text-[var(--foreground)]">
                                    Related Programming Questions
                                </h2>
                                <Link
                                    to="/questions"
                                    className="text-xs font-bold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                                >
                                    All Q&amp;A Guides <ArrowRight size={13} aria-hidden="true" />
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {relatedQuestions.map((rel) => (
                                    <Link
                                        key={rel.slug}
                                        to={`/questions/${rel.slug}`}
                                        className="p-4 sm:p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] dark:hover:border-emerald-400 transition-all space-y-2 group"
                                    >
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#193D35] dark:text-emerald-400">
                                            {rel.track}
                                        </span>
                                        <h3 className="text-sm sm:text-base font-display font-bold text-[var(--foreground)] group-hover:text-[#193D35] dark:group-hover:text-emerald-400 leading-snug">
                                            {rel.question}
                                        </h3>
                                        <p className="text-xs text-[var(--foreground-muted)] line-clamp-2 leading-relaxed">
                                            {rel.directAnswer}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    <div className="pt-2">
                        <Link
                            to="/questions"
                            className="inline-flex items-center gap-2 text-xs font-bold text-[var(--foreground-muted)] hover:text-[#193D35] dark:hover:text-emerald-400 transition-colors"
                        >
                            <ArrowLeft size={14} aria-hidden="true" />
                            <span>Back to All Programming Questions</span>
                        </Link>
                    </div>
                </article>

                {/* Dedicated Monetag / AdSense Ad Space */}
                <MonetagAdSpace slot="question-detail" />
            </main>

            <Footer />
        </div>
    );
}
