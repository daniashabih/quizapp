import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowRight } from 'lucide-react';

/**
 * Visible, accessible, semantic FAQ section designed for direct answers,
 * voice search clarity, and zero hidden text.
 */
export default function FaqSection({
    id = 'faq-section',
    title = 'Frequently Asked Questions',
    subtitle = '',
    faqs = [],
    footerLink = null,
    className = ''
}) {
    if (!Array.isArray(faqs) || faqs.length === 0) return null;

    return (
        <section
            aria-labelledby={id}
            className={`bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 shadow-xs space-y-5 ${className}`}
        >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#193D35] dark:text-emerald-400">
                        <HelpCircle size={14} aria-hidden="true" />
                        <span>Direct Answers &amp; FAQs</span>
                    </div>
                    <h2
                        id={id}
                        className="text-xl sm:text-2xl font-display font-extrabold text-[var(--foreground)] tracking-tight"
                    >
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-xs sm:text-sm text-[var(--foreground-muted)] max-w-3xl leading-relaxed">
                            {subtitle}
                        </p>
                    )}
                </div>

                {footerLink && footerLink.to && footerLink.label && (
                    <Link
                        to={footerLink.to}
                        className="text-xs font-bold text-[#193D35] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                        <span>{footerLink.label}</span>
                        <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {faqs.map((item) => (
                    <div
                        key={item.question}
                        className="p-4 sm:p-5 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] space-y-2"
                    >
                        <h3 className="text-sm font-display font-bold text-[var(--foreground)] leading-snug">
                            {item.question}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[var(--foreground-muted)] leading-relaxed">
                            {item.answer}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}
