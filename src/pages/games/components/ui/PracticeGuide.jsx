import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ChevronDown, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { getGameFaqs } from '../../../../services/aeoContent';

/**
 * Expandable Practice Guide & Quick Answers accordion card for the left sidebar.
 */
export const PracticeGuide = ({ game, subtitle = 'How gameplay and verification work', defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const shouldReduceMotion = useReducedMotion();
    const faqs = getGameFaqs(game);

    if (!Array.isArray(faqs) || faqs.length === 0) return null;

    return (
        <div className="rounded-2xl bg-white dark:bg-[#191C1B] border border-[#C0C9C3] dark:border-[#404944] overflow-hidden shadow-xs">
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setIsOpen(prev => !prev)}
                className="w-full flex items-center justify-between gap-3 px-5 py-4 cursor-pointer text-left hover:bg-[#F8FAF6] dark:hover:bg-[#1D201F] transition-colors"
            >
                <div className="flex items-center gap-2.5 min-w-0">
                    <HelpCircle size={20} className="text-[#003224] dark:text-[#99D3BA] shrink-0" aria-hidden="true" />
                    <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-[#191C1B] dark:text-[#E1E3E0]">
                            Practice Guide &amp; Quick Answers
                        </span>
                        <span className="text-xs text-[#404944] dark:text-[#C0C9C3] truncate">
                            {subtitle}
                        </span>
                    </div>
                </div>
                <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`text-[#404944] dark:text-[#C0C9C3] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                    }`}
                />
            </button>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        <div className="px-5 pb-5 pt-3 border-t border-[#C0C9C3] dark:border-[#404944] flex flex-col gap-3">
                            <div className="flex flex-col gap-2">
                                {faqs.map((item) => (
                                    <div
                                        key={item.question}
                                        className="p-3.5 rounded-lg bg-[#F2F4F1] dark:bg-[#1D201F] flex flex-col gap-1"
                                    >
                                        <h3 className="text-xs sm:text-[13px] font-bold text-[#191C1B] dark:text-[#E1E3E0]">
                                            {item.question}
                                        </h3>
                                        <p className="text-xs text-[#404944] dark:text-[#C0C9C3] leading-relaxed">
                                            {item.answer}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <Link
                                to="/questions"
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#003224] dark:text-[#99D3BA] hover:underline self-start"
                            >
                                <span>Browse Programming Q&amp;A</span>
                                <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PracticeGuide;
