import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    RotateCcw, Download, CheckCircle2, XCircle, Clock, BarChart3, Sparkles,
    Linkedin, ArrowRight, Gamepad2, BookOpen, Compass, Award
} from "lucide-react";
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import usePageSeo from '../../hooks/usePageSeo';
import { useSettings } from '../../context/SettingsContext';
import { resolveGameTechnologyGuide, getTechnologySeoBySlug } from '../../config/seoPagesConfig';

export default function Result() {
    usePageSeo({
        title: 'Coding Quiz Performance & Answer Results — Hangbug',
        noindex: true,
        disableStructuredData: true
    });
    const location = useLocation();
    const { settings } = useSettings();
    const {
        score = 0,
        total = 0,
        percentage = 0,
        category = 'Web Development',
        session = 1,
        timeTaken = 0,
        passed: passedFromState,
        passingScore: passingScoreFromState,
        isEligibleForCertificate: _isEligibleForCertificate,
        certificateId
    } = location.state || {};

    const effectivePassingScore = passingScoreFromState ?? settings?.passingScore ?? 70;
    const certificateThreshold = settings?.certificatePassingScore ?? 80;
    const passed = passedFromState !== undefined ? passedFromState : (percentage >= effectivePassingScore);
    const isAllSessions = session === 'all' || session === 'All' || session === 0;
    const numericSession = !isAllSessions ? parseInt(session, 10) : null;
    const nextSessionNumber = Number.isInteger(numericSession) && numericSession > 0 ? numericSession + 1 : null;
    const assessmentLabel = isAllSessions ? 'All Sessions' : `Session ${session}`;
    const [animateScore, setAnimateScore] = useState(0);
    const [showConfetti, setShowConfetti] = useState(passed);
    const minutes = Math.floor(timeTaken / 60);
    const secs = timeTaken % 60;
    const circumference = 2 * Math.PI * 60;
    const offset = circumference - (animateScore / 100) * circumference;

    const seoTrack = getTechnologySeoBySlug(category);
    const techSlug = seoTrack?.slug || String(category || '').toLowerCase().trim().replace(/\s+/g, '-');
    const guideInfo = resolveGameTechnologyGuide(techSlug, category);

    const [confettiParticles, setConfettiParticles] = useState([]);

    useEffect(() => {
        const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        if (prefersReduced) {
            setShowConfetti(false);
            return undefined;
        }
        const t = setTimeout(() => {
            setConfettiParticles(Array.from({ length: 42 }).map((_, i) => ({
                id: i,
                left: `${Math.random() * 100}%`,
                color: ['#193D35', '#42665B', '#D19A45', '#F3E5C5', '#67966D'][i % 5],
                duration: 2 + Math.random() * 3,
                delay: Math.random() * 2,
                rotation: Math.random() * 360,
                width: 4 + Math.random() * 6,
                height: 4 + Math.random() * 6,
            })));
        }, 0);
        return () => clearTimeout(t);
    }, []);

    useEffect(() => {
        const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        if (prefersReduced) {
            setAnimateScore(percentage);
            return undefined;
        }
        let interval = null;
        const timer = setTimeout(() => {
            interval = setInterval(() => {
                setAnimateScore(prev => {
                    if (prev >= percentage) {
                        clearInterval(interval);
                        return percentage;
                    }
                    return prev + 1;
                });
            }, 20);
        }, 250);
        return () => {
            clearTimeout(timer);
            if (interval) clearInterval(interval);
        };
    }, [percentage]);

    useEffect(() => {
        if (showConfetti) {
            const timer = setTimeout(() => setShowConfetti(false), 4000);
            return () => clearTimeout(timer);
        }
    }, [showConfetti]);

    const handleShareLinkedIn = () => {
        const shareUrl = certificateId
            ? `https://www.hangbug.com/certificate/view?id=${encodeURIComponent(certificateId)}`
            : `https://www.hangbug.com${seoTrack?.path || '/technologies'}`;
        window.open(
            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
            '_blank',
            'noopener,noreferrer'
        );
    };

    const grade = passed
        ? { label: percentage >= 90 ? "Exceptional" : "Commendable" }
        : { label: "Keep Practicing" };

    const pointsShortOfCert = certificateThreshold - percentage;

    return (
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col">
            {showConfetti && passed && (
                <div aria-hidden="true" className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
                    {confettiParticles.map(p => (
                        <div key={p.id} className="absolute rounded-sm"
                            style={{
                                left: p.left, top: '-2%',
                                backgroundColor: p.color,
                                animation: `confetti-fall ${p.duration}s linear ${p.delay}s infinite`,
                                transform: `rotate(${p.rotation}deg)`,
                                width: `${p.width}px`, height: `${p.height}px`,
                            }} />
                    ))}
                </div>
            )}
            <Navbar />
            <main id="main-content" className="flex-1 flex flex-col items-center justify-start px-4 pt-24 sm:pt-28 pb-14 w-full max-w-2xl mx-auto space-y-6">
                <div className="w-full animate-fade-up">
                    <div className="card overflow-hidden shadow-xl">
                        {/* Header */}
                        <div className="p-5 sm:p-6 lg:p-8 text-center bg-gradient-to-b from-[var(--muted-bg)] to-[var(--card-bg)]">
                            <div className="relative inline-flex mb-3" aria-hidden="true">
                                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#193D35] flex items-center justify-center text-3xl sm:text-4xl shadow-xl text-[#FCFAF4]">
                                    {passed ? '🏆' : '📚'}
                                </div>
                                {passed && <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#D19A45] flex items-center justify-center shadow-md"><Sparkles size={12} className="text-white" /></div>}
                            </div>
                            <h1 className="text-xl xs:text-2xl lg:text-3xl font-display font-extrabold text-[var(--foreground)] mb-1">
                                {passed ? `Congratulations! ${assessmentLabel} Passed` : `Keep Practicing ${assessmentLabel}`}
                            </h1>
                            <p className="text-[var(--foreground-muted)] text-xs sm:text-sm mb-4">
                                {passed
                                    ? `You passed ${category} (${assessmentLabel}) with ${percentage}% accuracy.`
                                    : `You scored ${percentage}%. Reach ${effectivePassingScore}% to pass this session or review the study guide below.`}
                            </p>

                            {/* Circular Score */}
                            <div className="circular-progress w-28 h-28 mx-auto mb-3" role="img" aria-label={`Quiz score ${percentage} percent`}>
                                <svg width="112" height="112" viewBox="0 0 144 144" aria-hidden="true">
                                    <circle cx="72" cy="72" r="60" fill="none" stroke="var(--card-border)" strokeWidth="8" />
                                    <circle cx="72" cy="72" r="60" fill="none" stroke="var(--color-primary)" strokeWidth="8" strokeLinecap="round"
                                        strokeDasharray={circumference} strokeDashoffset={offset} transform="rotate(-90, 72, 72)"
                                        style={{ transition: 'stroke-dashoffset 1.2s ease-out' }} />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-2xl sm:text-3xl font-display font-extrabold text-[#193D35] dark:text-emerald-300">{animateScore}%</span>
                                    <span className="text-[10px] text-[var(--foreground-muted)] font-semibold uppercase">Score</span>
                                </div>
                            </div>
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F3E5C5] text-[#193D35] border border-[#E2D0A6]">
                                Grade: {grade.label} · {assessmentLabel}
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="p-4 sm:p-6 space-y-4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                {[
                                    { label: 'Correct', value: score, icon: CheckCircle2, color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/25' },
                                    { label: 'Wrong', value: Math.max(0, total - score), icon: XCircle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-500/10 border-red-500/25' },
                                    { label: 'Total', value: total, icon: BarChart3, color: 'text-[#193D35] dark:text-emerald-300', bg: 'bg-[#F3E5C5]/40 dark:bg-[#193D35]/30 border-[#E2D0A6] dark:border-emerald-700/40' },
                                    { label: 'Time', value: `${minutes}:${secs < 10 ? `0${secs}` : secs}`, icon: Clock, color: 'text-[#193D35] dark:text-emerald-300', bg: 'bg-[#F3E5C5]/40 dark:bg-[#193D35]/30 border-[#E2D0A6] dark:border-emerald-700/40' },
                                ].map(s => (
                                    <div key={s.label} className={`p-2.5 sm:p-3 rounded-xl ${s.bg} border text-center`}>
                                        <s.icon size={15} className={`${s.color} mx-auto mb-1`} aria-hidden="true" />
                                        <p className={`text-lg font-display font-bold ${s.color}`}>{s.value}</p>
                                        <p className="text-[10px] text-[var(--foreground-muted)] font-semibold uppercase tracking-wider mt-0.5">{s.label}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5">
                                <div className="p-3 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] min-w-0">
                                    <p className="text-[9px] font-semibold text-[var(--foreground-muted)] uppercase mb-0.5">Technology &amp; Session</p>
                                    <p className="text-xs font-bold text-[var(--foreground)] break-words">{category} ({assessmentLabel})</p>
                                </div>
                                <div className="p-3 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)]">
                                    <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase mb-0.5">Assessment Status</p>
                                    <p className={`text-xs font-bold ${passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {passed ? `Passed (Target ${effectivePassingScore}%+)` : `Needs Review (Target ${effectivePassingScore}%+)`}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5">
                                <Link to="/quiz/start" state={{ category, language: category, session }} className="btn-primary min-h-11 justify-center py-2.5 text-xs sm:text-sm">
                                    <RotateCcw size={14} /> Retry {assessmentLabel}
                                </Link>
                                <Link to="/technologies" className="btn-secondary min-h-11 justify-center py-2.5 text-xs sm:text-sm">
                                    <Home size={14} /> Select Session
                                </Link>
                            </div>
                            {/* Certificate Callout */}
                            <div className="p-4 rounded-2xl bg-[#F3E5C5]/60 dark:bg-[#D19A45]/15 border border-[#D19A45]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-start gap-2.5">
                                    <Award size={20} className="text-[#193D35] dark:text-[#F3E5C5] shrink-0 mt-0.5" aria-hidden="true" />
                                    <div>
                                        <p className="text-xs font-extrabold text-[var(--foreground)]">Score-Based Certificate Unlocked!</p>
                                        <p className="text-[11px] text-[var(--foreground-muted)]">View, print PDF, or share your verified credential on LinkedIn.</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <Link
                                        to={`/certificate/view?id=${encodeURIComponent(certificateId)}`}
                                        className="btn-primary min-h-[40px] px-3.5 py-2 text-xs rounded-xl"
                                    >
                                        <Download size={13} aria-hidden="true" /> View Certificate
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleShareLinkedIn}
                                        className="btn-secondary min-h-[40px] px-3 py-2 text-xs rounded-xl cursor-pointer"
                                    >
                                        <Linkedin size={13} aria-hidden="true" /> Share
                                    </div>
                                </div>
                            ) : passed && pointsShortOfCert > 0 ? (
                                <div className="p-3.5 rounded-2xl bg-[var(--muted-bg)]/80 border border-[var(--card-border)] flex items-start gap-2.5 text-xs text-[var(--foreground-muted)]">
                                    <Award size={16} className="text-[#D19A45] shrink-0 mt-0.5" aria-hidden="true" />
                                    <p className="leading-relaxed">
                                        <strong className="text-[var(--foreground)]">Close to a certificate:</strong> Score <strong className="text-[var(--foreground)]">{certificateThreshold}% or higher</strong> ({pointsShortOfCert}% more) on a retry to unlock a shareable completion certificate.
                                    </p>
                                </div>
                            ) : null}

                            {/* Primary Action Row */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                {passed && nextSessionNumber ? (
                                    <Link
                                        to="/quiz/start"
                                        state={{ category, language: category, session: nextSessionNumber }}
                                        className="btn-primary min-h-[44px] justify-center py-2.5 text-xs sm:text-sm rounded-xl"
                                    >
                                        Continue to Session {nextSessionNumber} <ArrowRight size={14} aria-hidden="true" />
                                    </Link>
                                ) : (
                                    <Link
                                        to="/quiz/start"
                                        state={{ category, language: category, session }}
                                        className="btn-primary min-h-[44px] justify-center py-2.5 text-xs sm:text-sm rounded-xl"
                                    >
                                        <RotateCcw size={14} aria-hidden="true" /> Retry {assessmentLabel}
                                    </Link>
                                )}
                                <Link
                                    to={passed && nextSessionNumber ? '/quiz/start' : '/technologies'}
                                    state={passed && nextSessionNumber ? { category, language: category, session } : undefined}
                                    className="btn-secondary min-h-[44px] justify-center py-2.5 text-xs sm:text-sm rounded-xl"
                                >
                                    {passed && nextSessionNumber ? (
                                        <>
                                            <RotateCcw size={14} aria-hidden="true" /> Retry {assessmentLabel}
                                        </>
                                    ) : (
                                        <>
                                            <Compass size={14} aria-hidden="true" /> Explore Other Tracks
                                        </>
                                    )}
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recommended Next Learning Steps */}
                <section aria-labelledby="next-steps-heading" className="w-full card p-5 sm:p-6 space-y-4">
                    <div>
                        <h2 id="next-steps-heading" className="text-base sm:text-lg font-display font-extrabold text-[var(--foreground)]">
                            Recommended Next Learning Steps
                        </h2>
                        <p className="text-xs text-[var(--foreground-muted)]">
                            Keep building momentum with hands-on challenges, study guides, and companion quiz tracks.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Link
                            to={`/games/find-the-bug?tech=${encodeURIComponent(techSlug || 'all')}`}
                            className="p-4 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] hover:border-[#193D35] dark:hover:border-emerald-400 transition-all space-y-1.5 group"
                        >
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#193D35] dark:text-emerald-400">
                                <Gamepad2 size={15} aria-hidden="true" /> Coding Challenge
                            </div>
                            <p className="text-xs font-bold text-[var(--foreground)]">Play Find The Bug</p>
                            <p className="text-[11px] text-[var(--foreground-muted)] leading-relaxed">
                                Spot syntax and logic bugs in real code snippets.
                            </p>
                        </Link>
                        <Link
                            to={guideInfo.blogTo || '/blog'}
                            className="p-4 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] hover:border-[#193D35] dark:hover:border-emerald-400 transition-all space-y-1.5 group"
                        >
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#193D35] dark:text-emerald-400">
                                <BookOpen size={15} aria-hidden="true" /> Study Guide
                            </div>
                            <p className="text-xs font-bold text-[var(--foreground)] line-clamp-1">{guideInfo.blogLabel || 'Developer Tutorials'}</p>
                            <p className="text-[11px] text-[var(--foreground-muted)] leading-relaxed">
                                Review core concepts and official documentation notes.
                            </p>
                        </Link>
                        <Link
                            to="/technologies"
                            className="p-4 rounded-2xl bg-[var(--muted-bg)]/60 border border-[var(--card-border)] hover:border-[#193D35] dark:hover:border-emerald-400 transition-all space-y-1.5 group"
                        >
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#193D35] dark:text-emerald-400">
                                <Compass size={15} aria-hidden="true" /> Explore Catalog
                            </div>
                            <p className="text-xs font-bold text-[var(--foreground)]">Try Another Technology</p>
                            <p className="text-[11px] text-[var(--foreground-muted)] leading-relaxed">
                                Switch to another active quiz track or view saved sessions.
                            </p>
                        </Link>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}
