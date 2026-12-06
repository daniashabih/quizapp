import React, { useRef, useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import BrandLogo from '../../components/BrandLogo';
import usePageSeo from '../../hooks/usePageSeo';
import { SEO_PAGES_CONFIG } from '../../config/seoPagesConfig';
import { Download, Linkedin, ArrowLeft, Award, QrCode, Loader2, AlertCircle } from 'lucide-react';
import { notify } from '../../services/notificationService';
import { trackCertificateView, trackCertificateDownload } from '../../utils/analytics';

export default function CertificateView() {
    const location = useLocation();
    const navigate = useNavigate();
    const certRef = useRef(null);
    const hasTrackedViewRef = useRef(false);
    const [downloaded, setDownloaded] = useState(false);

    const searchParams = new URLSearchParams(location.search);
    const queryId = searchParams.get('id') || location.state?.certificateId || location.state?.id || '';
    const [lookupInput, setLookupInput] = useState(queryId);

    const [fetchedCert, setFetchedCert] = useState(null);
    const [loadingCert, setLoadingCert] = useState(Boolean(queryId));
    const [certError, setCertError] = useState(null);

    usePageSeo({
        title: SEO_PAGES_CONFIG.certificateInfo.title,
        description: 'Verify the authentic developer credentials, test scores, and issue dates of Hangbug skill assessment certificates.',
        noindex: true,
        disableStructuredData: true
    });

    useEffect(() => {
        if (!queryId) {
            setCertError('No certificate ID was provided. Open a valid certificate verification link.');
            setLoadingCert(false);
            return undefined;
        }

        let isMounted = true;
        setLoadingCert(true);
        setCertError(null);
        axios.get(`/certificates/verify/${encodeURIComponent(queryId)}`)
            .then(res => {
                if (!isMounted) return;
                if (res.data?.success && res.data?.certificate) {
                    setFetchedCert(res.data.certificate);
                } else {
                    setCertError('Certificate not found or invalid.');
                }
            })
            .catch(() => {
                if (isMounted) setCertError('Certificate not found or invalid.');
            })
            .finally(() => {
                if (isMounted) setLoadingCert(false);
            });

        return () => {
            isMounted = false;
        };
    }, [queryId]);

    const category = fetchedCert?.category || '';
    const percentage = fetchedCert?.percentage ?? 0;
    const certId = fetchedCert?.id || queryId;
    const learnerName = fetchedCert?.learnerName || fetchedCert?.user?.name || 'Verified Learner';
    const rawIssueDate = fetchedCert?.issueDate || fetchedCert?.issuedDate || fetchedCert?.createdAt;
    const issueDate = rawIssueDate
        ? new Date(rawIssueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        : '—';

    useEffect(() => {
        if (!loadingCert && !certError && fetchedCert && !hasTrackedViewRef.current) {
            hasTrackedViewRef.current = true;
            trackCertificateView({
                category,
                percentage,
                verificationStatus: 'verified'
            });
        }
    }, [loadingCert, certError, fetchedCert, category, percentage]);

    const handleDownload = () => {
        trackCertificateDownload({ category, certificateId: certId });
        setDownloaded(true);
        notify.success({
            id: `cert-download-${certId}`,
            title: 'Certificate ready',
            description: `Opening print/PDF export for your verified ${category} certificate (${certId}).`
        });
        if (typeof window !== 'undefined' && typeof window.print === 'function') {
            window.print();
        }
        setTimeout(() => setDownloaded(false), 3000);
    };

    const shareLinkedIn = () => {
        notify.info({
            id: 'cert-share-linkedin',
            title: 'Sharing credential',
            description: 'Opening LinkedIn to share your verified Hangbug certificate.'
        });
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank');
    };

    if (loadingCert) {
        return (
            <div className="min-h-screen bg-[var(--page-bg)] flex flex-col">
                <Navbar />
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                    <Loader2 size={36} className="animate-spin text-[#193D35] mb-3" />
                    <h1 className="text-sm font-semibold text-[var(--foreground-muted)]">Verifying Developer Certificate Credentials</h1>
                </div>
                <Footer />
            </div>
        );
    }

    if (certError || !queryId) {
        const handleLookupSubmit = (e) => {
            e.preventDefault();
            const trimmed = lookupInput.trim();
            if (!trimmed) return;
            navigate(`/certificate/view?id=${encodeURIComponent(trimmed)}`);
        };

        return (
            <div className="min-h-screen bg-[var(--page-bg)] flex flex-col">
                <Navbar />
                <main id="main-content" className="flex-1 flex flex-col items-center justify-center px-4 pt-24 pb-12 text-center">
                    <div className="p-8 rounded-3xl card border border-[var(--card-border)] max-w-lg w-full space-y-5">
                        {queryId ? (
                            <AlertCircle size={40} className="text-red-500 mx-auto" />
                        ) : (
                            <Award size={40} className="text-[#193D35] dark:text-emerald-400 mx-auto" />
                        )}
                        <h1 className="text-xl sm:text-2xl font-display font-bold text-[var(--foreground)]">
                            {queryId ? 'Certificate Not Found' : 'Verify a Hangbug Developer Certificate'}
                        </h1>
                        <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
                            {queryId
                                ? (certError || 'No matching certificate record was found for that ID.')
                                : 'Enter a Hangbug certificate verification ID below to confirm the recipient, technology track, score percentage, and issue date.'}
                        </p>
                        <form onSubmit={handleLookupSubmit} className="flex flex-col sm:flex-row gap-2 pt-1">
                            <input
                                type="text"
                                value={lookupInput}
                                onChange={(e) => setLookupInput(e.target.value)}
                                aria-label="Certificate Verification ID"
                                placeholder="Enter certificate ID..."
                                className="input-field flex-1 text-xs sm:text-sm py-2.5 px-3.5 rounded-xl"
                            />
                            <button type="submit" className="btn-primary text-xs py-2.5 px-5 rounded-xl justify-center cursor-pointer">
                                Verify ID
                            </button>
                        </form>
                        <div className="pt-3 border-t border-[var(--card-border)] space-y-2 text-left">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">How Certificates Work</h2>
                            <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                                Score 80% or higher on any published Hangbug technology quiz track to earn a shareable score-based completion certificate with a unique verification link.
                            </p>
                            <div className="flex flex-wrap gap-3 pt-1">
                                <Link to="/technologies" className="text-xs font-semibold text-[#193D35] dark:text-emerald-400 hover:underline">
                                    Browse Technology Quizzes →
                                </Link>
                                <Link to="/" className="text-xs font-semibold text-[var(--foreground-muted)] hover:text-[var(--foreground)]">
                                    Return to Home
                                </Link>
                            </div>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col">
            <div className="no-print"><Navbar /></div>
            <main id="main-content" className="flex-1 pt-24 pb-12">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
                        <Link to="/dashboard/certificates" className="inline-flex min-h-10 items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--foreground-muted)] hover:text-[#193D35] dark:hover:text-emerald-400 transition-colors">
                            <ArrowLeft size={16} aria-hidden="true" /> My Certificates
                        </Link>
                        <div className="flex flex-wrap items-center gap-2.5 w-full xs:w-auto">
                            <button type="button" onClick={handleDownload} className="btn-primary flex-1 xs:flex-initial min-h-11 text-xs sm:text-sm cursor-pointer">
                                <Download size={15} aria-hidden="true" /> {downloaded ? 'Ready to Save!' : 'Download / Print PDF'}
                            </button>
                            <button type="button" onClick={shareLinkedIn} className="btn-secondary flex-1 xs:flex-initial min-h-11 text-xs sm:text-sm cursor-pointer">
                                <Linkedin size={15} aria-hidden="true" /> Share on LinkedIn
                            </button>
                        </div>
                    </div>

                    {/* Certificate Card */}
                    <div ref={certRef} className="certificate-paper bg-[var(--card-bg)] border-4 sm:border-8 border-[#193D35] dark:border-[#D19A45]/60 rounded-2xl sm:rounded-3xl p-4 xs:p-6 sm:p-8 lg:p-12 shadow-2xl relative overflow-hidden text-[var(--foreground)]">
                        {/* Decorative Top Bar */}
                        <div className="h-2 bg-[#193D35] dark:bg-[#D19A45] rounded-full" />

                        {/* Watermark / Background Icon */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.04] pointer-events-none" aria-hidden="true">
                            <Award size={400} className="text-[#193D35] dark:text-[#D19A45] max-w-[75vw] h-auto" />
                        </div>

                        {/* Content Header */}
                        <div className="text-center pt-5 sm:pt-6 pb-4">
                            <BrandLogo variant="mark" size="lg" className="mx-auto mb-4" />
                            <div className="w-24 h-1 bg-[#D19A45] mx-auto mb-5 sm:mb-6 rounded-full" />
                            <h1 className="px-3 sm:px-4 py-1.5 rounded-2xl sm:rounded-full text-[10px] sm:text-xs font-bold bg-[#F3E5C5] text-[#193D35] border border-[#E2D0A6] uppercase tracking-wider sm:tracking-widest inline-block max-w-full leading-snug">
                                Hangbug Certificate of Completion — Verified Developer Credential
                            </h1>
                        </div>

                        {/* Body */}
                        <div className="text-center my-5 sm:my-6 space-y-3">
                            <p className="text-xs font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">This is to certify that</p>
                            <h2 className="text-xl xs:text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#193D35] dark:text-emerald-300 tracking-tight break-words">
                                {learnerName}
                            </h2>
                            <p className="text-xs sm:text-sm text-[var(--foreground-secondary)] max-w-md mx-auto leading-relaxed">
                                has successfully completed the <strong className="text-[#193D35] dark:text-emerald-300 font-bold">{category}</strong> assessment with a score of{' '}
                                <strong className="text-[#193D35] dark:text-emerald-300 font-bold">{percentage}%</strong>, demonstrating strong command of core concepts.
                            </p>
                        </div>

                        {/* Footer Info Grid */}
                        <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 sm:gap-4 pt-5 sm:pt-6 border-t border-[var(--card-border)] text-center max-w-lg mx-auto">
                            <div>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Score</p>
                                <p className="text-sm sm:text-base font-display font-extrabold text-[#193D35] dark:text-emerald-300">{percentage}%</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Issued Date</p>
                                <p className="text-sm sm:text-base font-display font-extrabold text-[#193D35] dark:text-emerald-300">{issueDate}</p>
                            </div>
                            <div className="min-w-0">
                                <p className="text-[9px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Verification ID</p>
                                <p className="text-[11px] sm:text-xs font-mono font-bold text-[var(--foreground-secondary)] break-all">{certId}</p>
                            </div>
                        </div>

                        {/* QR Code and Seal */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 sm:pt-6 mt-5 sm:mt-6 border-t border-[var(--card-border)] px-1 sm:px-4">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="p-2 bg-[var(--muted-bg)] border border-[var(--card-border)] rounded-xl shrink-0">
                                    <QrCode size={36} className="text-[#193D35]" />
                                </div>
                                <div className="text-left min-w-0">
                                    <p className="text-[9px] font-bold text-[var(--foreground-muted)] uppercase">Verify Online</p>
                                    <p className="text-[10px] text-[var(--foreground-muted)] font-mono break-all">www.hangbug.com/certificate/view</p>
                                </div>
                            </div>
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#F3E5C5] border border-[#E2D0A6] flex items-center justify-center shadow-xs shrink-0">
                                <Award size={24} className="text-[#D19A45]" />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
