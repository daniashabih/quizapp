import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
    BookOpen,
    Upload,
    Play,
    Pause,
    RotateCcw,
    Eye,
    Database,
    XCircle,
    Trash2,
    CheckCircle2,
    AlertTriangle,
    Clock,
    Loader2,
    Sparkles,
    ShieldCheck,
    Layers,
    Search,
    Edit3,
    Save,
    X,
    ArrowLeft,
    RefreshCw,
    FileText
} from 'lucide-react';
import { toast } from '../../../services/notificationService';
import { dialog } from '../../../services/dialogService';
import usePageSeo from '../../../hooks/usePageSeo';
import bookQuizService from '../../../services/bookQuizService';

const EXTRACTION_STATUSES = ['uploaded', 'analyzing_pdf', 'ocr_processing', 'detecting_sessions'];

const STATUS_BADGES = {
    uploading: { label: 'Uploading PDF', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
    uploaded: { label: 'Uploaded', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
    analyzing_pdf: { label: 'Analyzing PDF Pages', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    ocr_processing: { label: 'Running Scanned PDF OCR', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    detecting_sessions: { label: 'Detecting Sessions', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    ready: { label: 'Ready to Generate', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
    processing: { label: 'Processing', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    paused: { label: 'Paused', cls: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30' },
    completed: { label: 'Completed', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
    completed_with_errors: { label: 'Completed (With Failed Sessions)', cls: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
    failed: { label: 'Failed', cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
    cancelled: { label: 'Cancelled', cls: 'bg-slate-500/15 text-slate-400 border-slate-500/30' },
    pending: { label: 'Pending', cls: 'bg-slate-500/15 text-slate-400 border-slate-500/30' }
};

const UPLOAD_BADGES = {
    not_uploaded: { label: 'Not Uploaded', cls: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
    partial: { label: 'Partially Uploaded', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    uploaded: { label: 'Uploaded to DB', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' }
};

const VERIFICATION_BADGES = {
    pending: { label: 'Pending', cls: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
    in_progress: { label: 'Verifying', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
    verified: { label: 'AI Verified', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
    issues_found: { label: 'Issues / Retry Needed', cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30' }
};

function formatBytes(bytes) {
    const n = Number(bytes || 0);
    if (!n) return '0 B';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function StatusPill({ status, map = STATUS_BADGES }) {
    const entry = map[status] || { label: status || 'Unknown', cls: 'bg-slate-500/15 text-slate-400 border-slate-500/30' };
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${entry.cls}`}>
            {entry.label}
        </span>
    );
}

export default function AdminBookQuizGenerator({
    standalone = false,
    categories: propCategories = null,
    onQuestionsUploaded = null
}) {
    usePageSeo({
        title: 'Admin Book Quiz Generator — Hangbug',
        noindex: true,
        disableStructuredData: true,
        skip: !standalone
    });
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [activeJob, setActiveJob] = useState(null);
    const [loadingJobs, setLoadingJobs] = useState(true);

    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isExtracting, setIsExtracting] = useState(false);
    const [isRunningLoop, setIsRunningLoop] = useState(false);
    const [actionBusy, setActionBusy] = useState(false);
    const [uploadingDbScope, setUploadingDbScope] = useState(null);

    // Preview & Edit Modal State
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewQuestions, setPreviewQuestions] = useState([]);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewSession, setPreviewSession] = useState('all');
    const [previewDifficulty, setPreviewDifficulty] = useState('all');
    const [previewApproved, setPreviewApproved] = useState('all');
    const [previewSearch, setPreviewSearch] = useState('');
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [savingEdit, setSavingEdit] = useState(false);

    const fileInputRef = useRef(null);
    const runTokenRef = useRef(0);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            runTokenRef.current += 1;
        };
    }, []);

    // Sync categories list from props or API
    useEffect(() => {
        let ignore = false;
        const applyList = (rawList) => {
            const names = Array.from(new Set(
                (rawList || [])
                    .map(c => (typeof c === 'string' ? c : c?.name))
                    .filter(Boolean)
            ));
            if (ignore) return;
            setCategories(names);
            setSelectedCategory((prev) => {
                if (prev && names.includes(prev)) return prev;
                const wp = names.find(n => n.toLowerCase() === 'wordpress');
                return wp || names[0] || 'WordPress';
            });
        };

        if (Array.isArray(propCategories) && propCategories.length > 0) {
            applyList(propCategories);
            return () => { ignore = true; };
        }

        bookQuizService.getCategories()
            .then(applyList)
            .catch(() => {
                if (!ignore) {
                    setCategories(['WordPress']);
                    setSelectedCategory(prev => prev || 'WordPress');
                }
            });

        return () => { ignore = true; };
    }, [propCategories]);

    const upsertJobInList = useCallback((jobData) => {
        if (!jobData?.id || !isMountedRef.current) return;
        setActiveJob(jobData);
        setJobs((prev) => {
            const exists = prev.some(j => j.id === jobData.id);
            if (!exists) return [jobData, ...prev];
            return prev.map(j => (j.id === jobData.id ? jobData : j));
        });
    }, []);

    const fetchJobs = useCallback(async (preferredJobId = null) => {
        setLoadingJobs(true);
        try {
            const res = await bookQuizService.listJobs();
            const list = res?.jobs || [];
            if (!isMountedRef.current) return;
            setJobs(list);
            setActiveJob((prev) => {
                const targetId = preferredJobId || prev?.id;
                if (targetId) {
                    const matched = list.find(j => j.id === targetId);
                    if (matched) return matched;
                }
                return list[0] || null;
            });
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to load PDF book quiz jobs.');
        } finally {
            if (isMountedRef.current) setLoadingJobs(false);
        }
    }, []);

    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    const sleepWithToken = (ms, token) => new Promise((resolve) => {
        setTimeout(() => resolve(runTokenRef.current === token && isMountedRef.current), ms);
    });

    const runExtractLoop = useCallback(async (jobId) => {
        const token = ++runTokenRef.current;
        if (isMountedRef.current) setIsExtracting(true);

        try {
            while (runTokenRef.current === token && isMountedRef.current) {
                const res = await bookQuizService.runExtractStep(jobId);
                if (res?.job) {
                    upsertJobInList(res.job);
                }

                if (res?.done || !res?.needsMoreSteps) {
                    if (res?.job?.status === 'ready') {
                        toast.success(`Detected ${res.job.totalSessions} session(s). Ready to generate 50 MCQs per session!`);
                    }
                    break;
                }

                const delay = res?.locked ? 1200 : 250;
                const keepGoing = await sleepWithToken(delay, token);
                if (!keepGoing) break;
            }
        } catch (err) {
            const msg = err?.response?.data?.error || err?.message || 'PDF extraction stopped due to an error.';
            toast.error(msg);
            try {
                const details = await bookQuizService.getJobDetails(jobId);
                if (details?.job) upsertJobInList(details.job);
            } catch {
                // ignore refresh failure
            }
        } finally {
            if (isMountedRef.current && runTokenRef.current === token) {
                setIsExtracting(false);
            }
        }
    }, [upsertJobInList]);

    const runGenerationLoop = useCallback(async (jobId) => {
        const token = ++runTokenRef.current;
        if (isMountedRef.current) setIsRunningLoop(true);

        try {
            while (runTokenRef.current === token && isMountedRef.current) {
                const res = await bookQuizService.runGenerationStep(jobId);
                if (res?.job) {
                    upsertJobInList(res.job);
                }

                if (res?.paused || res?.cancelled) {
                    break;
                }

                if (res?.done || !res?.needsMoreSteps) {
                    const finalStatus = res?.job?.status;
                    if (finalStatus === 'completed') {
                        toast.success(`Completed all ${res.job.totalSessions} sessions! Review questions and upload to Question Bank.`);
                    } else if (finalStatus === 'completed_with_errors' || finalStatus === 'failed') {
                        toast.warning(res?.message || 'Generation finished with failed session(s). You can retry failed sessions individually.');
                    }
                    break;
                }

                if (res?.rateLimited) {
                    const waitSecs = Math.max(2, Math.min(30, Number(res.retryAfterSeconds || 5)));
                    const ok = await sleepWithToken(waitSecs * 1000, token);
                    if (!ok) break;
                    continue;
                }

                const delay = res?.locked ? 1200 : 300;
                const keepGoing = await sleepWithToken(delay, token);
                if (!keepGoing) break;
            }
        } catch (err) {
            const msg = err?.response?.data?.error || err?.message || 'Generation interrupted. Progress is saved — click Resume Generation.';
            toast.error(msg);
            try {
                const details = await bookQuizService.getJobDetails(jobId);
                if (details?.job) upsertJobInList(details.job);
            } catch {
                // ignore
            }
        } finally {
            if (isMountedRef.current && runTokenRef.current === token) {
                setIsRunningLoop(false);
            }
        }
    }, [upsertJobInList]);

    const handleUploadBook = async (e) => {
        e.preventDefault();
        if (!selectedCategory) {
            toast.error('Please select a target category/technology before uploading.');
            return;
        }
        if (!selectedFile) {
            toast.error('Please select a PDF book file first.');
            return;
        }
        if (!selectedFile.name.toLowerCase().endsWith('.pdf') && selectedFile.type !== 'application/pdf') {
            toast.error('Only .pdf files are supported.');
            return;
        }

        // Stop any previous running background loop cleanly
        runTokenRef.current += 1;
        setUploading(true);
        setUploadProgress(5);

        try {
            const uploadRes = await bookQuizService.uploadPdf({
                file: selectedFile,
                category: selectedCategory,
                targetPerSession: 50,
                onUploadProgress: (evt) => {
                    if (isMountedRef.current) setUploadProgress(evt?.percent || 50);
                }
            });

            const uploadedJob = uploadRes?.job;
            if (!uploadedJob?.id) {
                throw new Error('Upload succeeded without a job ID.');
            }

            upsertJobInList(uploadedJob);
            setSelectedFile(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
            setUploading(false);
            setUploadProgress(0);

            toast.info('PDF uploaded! Extracting text and detecting book sessions...');
            await runExtractLoop(uploadedJob.id);
        } catch (err) {
            setUploading(false);
            setUploadProgress(0);
            toast.error(err?.response?.data?.error || err?.message || 'Failed to upload PDF book.');
        }
    };

    const handleStartGeneration = async () => {
        if (!activeJob?.id) return;
        setActionBusy(true);
        try {
            const res = await bookQuizService.startGeneration(activeJob.id);
            if (res?.job) upsertJobInList(res.job);
            setActionBusy(false);
            await runGenerationLoop(activeJob.id);
        } catch (err) {
            setActionBusy(false);
            toast.error(err?.response?.data?.error || 'Unable to start generation.');
        }
    };

    const handlePauseGeneration = async () => {
        if (!activeJob?.id) return;
        runTokenRef.current += 1;
        setIsRunningLoop(false);
        setIsExtracting(false);
        setActionBusy(true);
        try {
            const res = await bookQuizService.pauseGeneration(activeJob.id);
            if (res?.job) upsertJobInList(res.job);
            toast.info('Generation paused. Progress is safely saved in MongoDB.');
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to pause generation.');
        } finally {
            setActionBusy(false);
        }
    };

    const handleResumeGeneration = async () => {
        if (!activeJob?.id) return;
        if (
            EXTRACTION_STATUSES.includes(activeJob.status) ||
            (activeJob.status === 'paused' && (activeJob.totalSessions || 0) === 0)
        ) {
            await runExtractLoop(activeJob.id);
            return;
        }
        setActionBusy(true);
        try {
            const res = await bookQuizService.resumeGeneration(activeJob.id);
            if (res?.job) upsertJobInList(res.job);
            setActionBusy(false);
            await runGenerationLoop(activeJob.id);
        } catch (err) {
            setActionBusy(false);
            toast.error(err?.response?.data?.error || 'Failed to resume generation.');
        }
    };

    const handleRetrySession = async (sessionNumber) => {
        if (!activeJob?.id || !sessionNumber) return;
        setActionBusy(true);
        try {
            const res = await bookQuizService.retrySession(activeJob.id, sessionNumber);
            if (res?.job) upsertJobInList(res.job);
            setActionBusy(false);
            toast.info(`Retrying Session ${sessionNumber}...`);
            await runGenerationLoop(activeJob.id);
        } catch (err) {
            setActionBusy(false);
            toast.error(err?.response?.data?.error || `Failed to retry Session ${sessionNumber}.`);
        }
    };

    const handleCancelProcessing = async () => {
        if (!activeJob?.id) return;
        const confirmed = await dialog.confirm({
            title: 'Cancel Book Quiz Generation?',
            message: `Cancel remaining processing for "${activeJob.fileName}"? Questions already generated or uploaded to the Question Bank will be preserved.`,
            confirmText: 'Cancel Processing'
        });
        if (!confirmed) return;

        runTokenRef.current += 1;
        setIsRunningLoop(false);
        setIsExtracting(false);
        setActionBusy(true);
        try {
            const res = await bookQuizService.cancelProcessing(activeJob.id);
            if (res?.job) upsertJobInList(res.job);
            toast.info('Book quiz processing cancelled.');
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to cancel processing.');
        } finally {
            setActionBusy(false);
        }
    };

    const handleDeleteJob = async (job) => {
        if (!job?.id) return;
        const confirmed = await dialog.confirmDelete({
            title: 'Delete Staging Job?',
            message: `Remove staging job for "${job.fileName}" (${job.category})? Questions already uploaded to the Hangbug Question Bank will NOT be deleted.`,
            confirmText: 'Delete Job'
        });
        if (!confirmed) return;

        if (activeJob?.id === job.id) {
            runTokenRef.current += 1;
            setIsRunningLoop(false);
            setIsExtracting(false);
        }

        try {
            await bookQuizService.deleteJob(job.id);
            toast.success('Staging job deleted.');
            setJobs((prev) => {
                const next = prev.filter(j => j.id !== job.id);
                if (activeJob?.id === job.id) {
                    setActiveJob(next[0] || null);
                }
                return next;
            });
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to delete job.');
        }
    };

    const loadPreviewQuestions = useCallback(async (jobId, filters = {}) => {
        if (!jobId) return;
        setPreviewLoading(true);
        try {
            const res = await bookQuizService.getJobQuestions(jobId, {
                session: filters.session ?? previewSession,
                difficulty: filters.difficulty ?? previewDifficulty,
                approved: filters.approved ?? previewApproved,
                search: filters.search ?? previewSearch
            });
            setPreviewQuestions(res?.questions || []);
            if (res?.job) upsertJobInList(res.job);
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to load staged questions.');
        } finally {
            setPreviewLoading(false);
        }
    }, [previewSession, previewDifficulty, previewApproved, previewSearch, upsertJobInList]);

    const openPreviewModal = async (sessionFilter = 'all') => {
        if (!activeJob?.id) return;
        const sVal = String(sessionFilter);
        setPreviewSession(sVal);
        setPreviewDifficulty('all');
        setPreviewApproved('all');
        setPreviewSearch('');
        setEditingQuestion(null);
        setPreviewOpen(true);
        await loadPreviewQuestions(activeJob.id, {
            session: sVal,
            difficulty: 'all',
            approved: 'all',
            search: ''
        });
    };

    const handleToggleApprove = async (q) => {
        if (!activeJob?.id) return;
        try {
            const nextApproved = q.approved === false;
            const res = await bookQuizService.updateStagedQuestion(
                activeJob.id,
                q.sessionNumber,
                q.uid,
                { approved: nextApproved }
            );
            setPreviewQuestions(prev => prev.map(item => (item.uid === q.uid ? res.question : item)));
            if (res?.job) upsertJobInList(res.job);
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to update approval status.');
        }
    };

    const handleSaveQuestionEdit = async (e) => {
        e.preventDefault();
        if (!activeJob?.id || !editingQuestion) return;
        setSavingEdit(true);
        try {
            const res = await bookQuizService.updateStagedQuestion(
                activeJob.id,
                editingQuestion.sessionNumber,
                editingQuestion.uid,
                {
                    question_text: editingQuestion.question_text,
                    options: editingQuestion.options,
                    correct_answer: editingQuestion.correct_answer,
                    explanation: editingQuestion.explanation,
                    topic: editingQuestion.topic,
                    difficulty: editingQuestion.difficulty,
                    source_page: editingQuestion.source_page
                }
            );
            setPreviewQuestions(prev => prev.map(item => (item.uid === editingQuestion.uid ? res.question : item)));
            if (res?.job) upsertJobInList(res.job);
            setEditingQuestion(null);
            toast.success('Question updated.');
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to save question edit.');
        } finally {
            setSavingEdit(false);
        }
    };

    const handleUploadApproved = async (sessionNumber = 'all') => {
        if (!activeJob?.id) return;
        const scopeLabel = sessionNumber === 'all'
            ? `all approved questions across ${activeJob.category}`
            : `approved questions from Session ${sessionNumber}`;
        const confirmed = await dialog.confirm({
            title: 'Upload Approved Questions to Question Bank?',
            message: `Insert ${scopeLabel} directly into the existing MongoDB Question Bank under "${activeJob.category}"? Duplicates are automatically prevented and existing questions will never be overwritten.`,
            confirmText: 'Upload Approved Questions'
        });
        if (!confirmed) return;

        setUploadingDbScope(String(sessionNumber));
        try {
            const res = await bookQuizService.uploadApprovedQuestions(activeJob.id, sessionNumber);
            if (res?.job) upsertJobInList(res.job);
            if (previewOpen) {
                await loadPreviewQuestions(activeJob.id);
            }
            toast.success(
                `Uploaded ${res?.uploaded || 0} question(s) to "${activeJob.category}".` +
                (res?.skippedDuplicates ? ` (${res.skippedDuplicates} duplicate(s) safely skipped)` : '')
            );
            onQuestionsUploaded?.();
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Failed to upload questions to database.');
        } finally {
            setUploadingDbScope(null);
        }
    };

    const firstFailedSession = useMemo(() => {
        return (activeJob?.sessions || []).find(s => s.status === 'failed') || null;
    }, [activeJob]);

    const pendingUploadCount = useMemo(() => {
        if (!activeJob) return 0;
        const approvedTotal = (activeJob.sessions || []).reduce((sum, s) => sum + (s.approvedCount || 0), 0);
        return Math.max(0, approvedTotal - (activeJob.totalQuestionsUploaded || 0));
    }, [activeJob]);

    const handleSelectJob = (job) => {
        if (activeJob?.id !== job.id) {
            runTokenRef.current += 1;
            setIsRunningLoop(false);
            setIsExtracting(false);
            setActiveJob(job);
        }
    };

    return (
        <div className={standalone ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6' : 'space-y-6'}>
            {standalone && (
                <div className="flex items-center justify-between">
                    <Link
                        to="/admin"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--foreground-muted)] hover:text-[#D19A45] transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Admin Dashboard
                    </Link>
                </div>
            )}

            {/* Header */}
            <div className="card p-6 border border-[#D19A45]/25 bg-gradient-to-br from-[#193D35]/15 via-transparent to-[#D19A45]/10">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D19A45]/15 border border-[#D19A45]/30 text-[#D19A45] text-[11px] font-bold uppercase tracking-wider mb-2">
                            <Sparkles className="w-3.5 h-3.5" />
                            PDF Book → Session-Wise AI Quiz Generator
                        </div>
                        <h2 className="text-xl font-bold text-[var(--foreground)]">
                            Generate 50 Verified MCQs Per Session From Any PDF Book
                        </h2>
                        <p className="text-xs text-[var(--foreground-muted)] mt-1 max-w-3xl">
                            Upload a complete PDF book, detect every session/chapter automatically, generate 50 book-grounded MCQs per session (40% Easy, 40% Medium, 20% Hard), verify every question against the source pages, preview & edit, and upload straight into the existing Hangbug MongoDB Question Bank.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => fetchJobs(activeJob?.id)}
                        disabled={loadingJobs}
                        className="btn-secondary shrink-0 inline-flex items-center gap-2 text-xs"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingJobs ? 'animate-spin' : ''}`} />
                        Refresh Jobs
                    </button>
                </div>
            </div>

            {/* Upload Form + Recent Jobs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Upload Card */}
                <form onSubmit={handleUploadBook} className="lg:col-span-5 card p-5 space-y-4">
                    <h3 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
                        <Upload className="w-4 h-4 text-[#D19A45]" />
                        1. Upload PDF Book & Select Category
                    </h3>

                    <div>
                        <label className="block text-xs font-semibold text-[var(--foreground-muted)] mb-1.5">
                            Target Technology / Category
                        </label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            disabled={uploading || isExtracting}
                            className="input-field w-full text-sm"
                        >
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        <p className="text-[11px] text-[var(--foreground-muted)] mt-1">
                            Approved questions are inserted directly into the existing <strong>{selectedCategory || 'selected'}</strong> question bank without duplicating categories.
                        </p>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[var(--foreground-muted)] mb-1.5">
                            PDF Book File (Supports Searchable & Scanned PDFs up to 50 MB)
                        </label>
                        <div className="border-2 border-dashed border-[var(--card-border)] hover:border-[#D19A45]/60 rounded-xl p-4 text-center transition-colors">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                disabled={uploading || isExtracting}
                                className="hidden"
                                id="book-quiz-pdf-input"
                            />
                            <label htmlFor="book-quiz-pdf-input" className="cursor-pointer block space-y-1.5">
                                <FileText className="w-7 h-7 mx-auto text-[#D19A45]" />
                                {selectedFile ? (
                                    <div>
                                        <p className="text-xs font-bold text-[var(--foreground)] break-all">{selectedFile.name}</p>
                                        <p className="text-[11px] text-emerald-400">{formatBytes(selectedFile.size)} selected</p>
                                    </div>
                                ) : (
                                    <div>
                                        <p className="text-xs font-semibold text-[var(--foreground)]">Click to choose a PDF book</p>
                                        <p className="text-[11px] text-[var(--foreground-muted)]">Files over 3 MB upload automatically in 2 MB chunks</p>
                                    </div>
                                )}
                            </label>
                        </div>
                    </div>

                    <div className="rounded-lg bg-[var(--background)]/70 border border-[var(--card-border)] p-3 text-[11px] text-[var(--foreground-muted)] space-y-1">
                        <div className="flex items-center justify-between font-semibold text-[var(--foreground)]">
                            <span>Per-Session Quota</span>
                            <span className="text-[#D19A45]">50 Verified MCQs / Session</span>
                        </div>
                        <p>Balanced split per session: 20 Easy (40%) • 20 Medium (40%) • 10 Hard (20%).</p>
                    </div>

                    {uploading && (
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-[var(--foreground-muted)]">Uploading PDF...</span>
                                <span className="font-bold text-[#D19A45]">{uploadProgress}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-[var(--background)] overflow-hidden">
                                <div
                                    className="h-full bg-[#D19A45] transition-all duration-200"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={uploading || isExtracting || !selectedFile || !selectedCategory}
                        className="btn-primary w-full inline-flex items-center justify-center gap-2 text-xs py-2.5 disabled:opacity-50"
                    >
                        {uploading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Uploading Book ({uploadProgress}%)...
                            </>
                        ) : isExtracting ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Extracting PDF & Detecting Sessions...
                            </>
                        ) : (
                            <>
                                <Upload className="w-4 h-4" />
                                Upload PDF & Detect Sessions
                            </>
                        )}
                    </button>
                </form>

                {/* Recent Jobs List */}
                <div className="lg:col-span-7 card p-5 flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
                            <Layers className="w-4 h-4 text-[#D19A45]" />
                            Book Processing Jobs ({jobs.length})
                        </h3>
                        <span className="text-[11px] text-[var(--foreground-muted)]">
                            Resumable across refreshes & server limits
                        </span>
                    </div>

                    {loadingJobs && jobs.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center py-10 text-xs text-[var(--foreground-muted)]">
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            Loading PDF jobs...
                        </div>
                    ) : jobs.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center py-10 text-center text-xs text-[var(--foreground-muted)]">
                            <BookOpen className="w-8 h-8 opacity-40 mb-2" />
                            No PDF books uploaded yet. Upload your first PDF book on the left to detect chapters/sessions.
                        </div>
                    ) : (
                        <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                            {jobs.map((job) => {
                                const selected = activeJob?.id === job.id;
                                return (
                                    <div
                                        key={job.id}
                                        onClick={() => handleSelectJob(job)}
                                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                                            selected
                                                ? 'border-[#D19A45] bg-[#D19A45]/10'
                                                : 'border-[var(--card-border)] hover:border-[#D19A45]/40 bg-[var(--background)]/40'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-xs font-bold text-[var(--foreground)] truncate max-w-[260px]">
                                                        {job.fileName}
                                                    </span>
                                                    <span className="px-2 py-0.5 rounded bg-[#193D35]/60 text-[#D19A45] text-[10px] font-bold">
                                                        {job.category}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-[var(--foreground-muted)] mt-1">
                                                    {job.totalSessions || 0} sessions • {job.totalQuestionsVerified || 0}/{job.totalTargetQuestions || 0} verified • {job.totalQuestionsUploaded || 0} uploaded
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <StatusPill status={job.status} />
                                                <button
                                                    type="button"
                                                    title="Delete Staging Job"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteJob(job);
                                                    }}
                                                    className="p-1 text-[var(--foreground-muted)] hover:text-rose-400 transition-colors"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Active Job Processing Dashboard */}
            {activeJob && (
                <div className="card p-6 space-y-6">
                    {/* Dashboard Summary Metrics Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                        <div className="p-3 rounded-xl bg-[var(--background)]/60 border border-[var(--card-border)]">
                            <p className="text-[10px] uppercase tracking-wider text-[var(--foreground-muted)]">PDF Filename</p>
                            <p className="text-xs font-bold text-[var(--foreground)] mt-1 truncate" title={activeJob.fileName}>
                                {activeJob.fileName}
                            </p>
                            <p className="text-[10px] text-[var(--foreground-muted)] mt-0.5">
                                {formatBytes(activeJob.fileSize)} • {activeJob.totalPages || 0} pages
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-[var(--background)]/60 border border-[var(--card-border)]">
                            <p className="text-[10px] uppercase tracking-wider text-[var(--foreground-muted)]">Category</p>
                            <p className="text-xs font-bold text-[#D19A45] mt-1">{activeJob.category}</p>
                            <p className="text-[10px] text-[var(--foreground-muted)] mt-0.5 truncate">
                                AI: {activeJob.aiProvider || 'server'}
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-[var(--background)]/60 border border-[var(--card-border)]">
                            <p className="text-[10px] uppercase tracking-wider text-[var(--foreground-muted)]">Sessions Detected</p>
                            <p className="text-lg font-bold text-[var(--foreground)] mt-0.5">
                                {activeJob.totalSessions || 0}
                            </p>
                            <p className="text-[10px] text-[var(--foreground-muted)]">
                                {activeJob.completedSessions || 0} completed • {activeJob.failedSessions || 0} failed
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-[var(--background)]/60 border border-[var(--card-border)]">
                            <p className="text-[10px] uppercase tracking-wider text-[var(--foreground-muted)]">Questions Generated</p>
                            <p className="text-lg font-bold text-emerald-400 mt-0.5">
                                {activeJob.totalQuestionsVerified || 0}
                                <span className="text-xs text-[var(--foreground-muted)] font-normal">
                                    /{activeJob.totalTargetQuestions || 0}
                                </span>
                            </p>
                            <p className="text-[10px] text-[var(--foreground-muted)]">
                                Target {activeJob.targetPerSession || 50}/session
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-[var(--background)]/60 border border-[var(--card-border)]">
                            <p className="text-[10px] uppercase tracking-wider text-[var(--foreground-muted)]">AI Verification</p>
                            <div className="mt-1">
                                <span className="text-xs font-bold text-[var(--foreground)]">
                                    {activeJob.totalQuestionsVerified || 0} verified
                                </span>
                            </div>
                            <p className="text-[10px] text-amber-400 mt-0.5">
                                {activeJob.totalQuestionsRejected || 0} rejected &amp; regenerated
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-[var(--background)]/60 border border-[var(--card-border)]">
                            <p className="text-[10px] uppercase tracking-wider text-[var(--foreground-muted)]">Database Upload</p>
                            <div className="mt-1">
                                <StatusPill status={activeJob.uploadStatus} map={UPLOAD_BADGES} />
                            </div>
                            <p className="text-[10px] text-[var(--foreground-muted)] mt-1">
                                {activeJob.totalQuestionsUploaded || 0} saved in MongoDB
                            </p>
                        </div>
                    </div>

                    {/* Progress & Status Banner */}
                    <div className="p-4 rounded-xl bg-[var(--background)]/70 border border-[var(--card-border)] space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 flex-wrap">
                                <StatusPill status={activeJob.status} />
                                {(isExtracting || isRunningLoop) && (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        Live batch runner active
                                    </span>
                                )}
                                {activeJob.activeSessionNumber && (
                                    <span className="text-xs text-[var(--foreground-muted)]">
                                        Active: Session {activeJob.activeSessionNumber}
                                    </span>
                                )}
                            </div>
                            <span className="text-xs font-bold text-[#D19A45]">
                                {activeJob.progressPercent || 0}% Complete
                            </span>
                        </div>

                        <div className="h-2.5 rounded-full bg-[var(--card-bg)] overflow-hidden border border-[var(--card-border)]">
                            <div
                                className="h-full bg-gradient-to-r from-[#193D35] via-emerald-500 to-[#D19A45] transition-all duration-300"
                                style={{ width: `${Math.min(100, Math.max(0, activeJob.progressPercent || 0))}%` }}
                            />
                        </div>

                        <p className="text-xs text-[var(--foreground-muted)]">
                            {activeJob.stageMessage || 'Waiting for administrator action.'}
                        </p>

                        {activeJob.lastError && (
                            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                                <span>{activeJob.lastError}</span>
                            </div>
                        )}
                    </div>

                    {/* 7 Required Action Controls */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* 1. Start Generation */}
                        <button
                            type="button"
                            onClick={handleStartGeneration}
                            disabled={
                                actionBusy || isExtracting || isRunningLoop ||
                                !['ready'].includes(activeJob.status) ||
                                (activeJob.totalSessions || 0) === 0
                            }
                            className="btn-primary inline-flex items-center gap-1.5 text-xs px-3.5 py-2 disabled:opacity-40"
                        >
                            <Play className="w-3.5 h-3.5" />
                            Start Generation
                        </button>

                        {/* 2. Pause Generation */}
                        <button
                            type="button"
                            onClick={handlePauseGeneration}
                            disabled={
                                actionBusy ||
                                (!isRunningLoop && !isExtracting && activeJob.status !== 'processing' && !EXTRACTION_STATUSES.includes(activeJob.status))
                            }
                            className="btn-secondary inline-flex items-center gap-1.5 text-xs px-3.5 py-2 disabled:opacity-40"
                        >
                            <Pause className="w-3.5 h-3.5" />
                            Pause Generation
                        </button>

                        {/* 3. Resume Generation */}
                        <button
                            type="button"
                            onClick={handleResumeGeneration}
                            disabled={
                                actionBusy || isRunningLoop || isExtracting ||
                                !['paused', 'processing', ...EXTRACTION_STATUSES].includes(activeJob.status)
                            }
                            className="btn-secondary border-[#D19A45]/40 text-[#D19A45] inline-flex items-center gap-1.5 text-xs px-3.5 py-2 disabled:opacity-40"
                        >
                            <Play className="w-3.5 h-3.5" />
                            Resume Generation
                        </button>

                        {/* 4. Retry Failed Session */}
                        <button
                            type="button"
                            onClick={() => firstFailedSession && handleRetrySession(firstFailedSession.sessionNumber)}
                            disabled={actionBusy || isRunningLoop || !firstFailedSession}
                            className="btn-secondary border-amber-500/40 text-amber-400 inline-flex items-center gap-1.5 text-xs px-3.5 py-2 disabled:opacity-40"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            {firstFailedSession
                                ? `Retry Failed Session (${firstFailedSession.sessionNumber})`
                                : 'Retry Failed Session'}
                        </button>

                        {/* 5. Preview Questions */}
                        <button
                            type="button"
                            onClick={() => openPreviewModal('all')}
                            disabled={(activeJob.totalQuestionsVerified || 0) === 0}
                            className="btn-secondary inline-flex items-center gap-1.5 text-xs px-3.5 py-2 disabled:opacity-40"
                        >
                            <Eye className="w-3.5 h-3.5" />
                            Preview Questions ({activeJob.totalQuestionsVerified || 0})
                        </button>

                        {/* 6. Upload Approved Questions */}
                        <button
                            type="button"
                            onClick={() => handleUploadApproved('all')}
                            disabled={uploadingDbScope !== null || pendingUploadCount === 0}
                            className="inline-flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors disabled:opacity-40"
                        >
                            {uploadingDbScope === 'all' ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <Database className="w-3.5 h-3.5" />
                            )}
                            Upload Approved Questions ({pendingUploadCount})
                        </button>

                        {/* 7. Cancel Processing */}
                        <button
                            type="button"
                            onClick={handleCancelProcessing}
                            disabled={
                                actionBusy ||
                                !['uploading', ...EXTRACTION_STATUSES, 'ready', 'processing', 'paused'].includes(activeJob.status)
                            }
                            className="inline-flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-lg font-semibold bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/30 transition-colors disabled:opacity-40 ml-auto"
                        >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancel Processing
                        </button>
                    </div>

                    {/* Session-Wise Table */}
                    <div className="overflow-x-auto rounded-xl border border-[var(--card-border)]">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[var(--background)]/80 border-b border-[var(--card-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                                    <th className="px-4 py-3">Session / Chapter</th>
                                    <th className="px-4 py-3 text-right">Questions</th>
                                    <th className="px-4 py-3">Difficulty Split (40/40/20)</th>
                                    <th className="px-4 py-3">AI Verification</th>
                                    <th className="px-4 py-3">DB Upload</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--card-border)] text-xs">
                                {(activeJob.sessions || []).length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-[var(--foreground-muted)]">
                                            {EXTRACTION_STATUSES.includes(activeJob.status) || isExtracting
                                                ? 'Detecting sessions and chapters from uploaded PDF...'
                                                : 'No sessions detected yet.'}
                                        </td>
                                    </tr>
                                ) : (
                                    activeJob.sessions.map((s) => {
                                        const canUploadSession = (s.approvedCount || 0) > (s.uploadedCount || 0);
                                        return (
                                            <tr key={s.id || s.sessionNumber} className="hover:bg-[var(--background)]/40">
                                                <td className="px-4 py-3 align-top max-w-xs">
                                                    <div className="font-bold text-[var(--foreground)]">
                                                        Session {s.sessionNumber}: {s.title}
                                                    </div>
                                                    <div className="text-[11px] text-[var(--foreground-muted)] mt-0.5">
                                                        Pages {s.startPage}–{s.endPage}
                                                        {s.topics?.length > 0 && (
                                                            <span> • {s.topics.slice(0, 3).join(', ')}</span>
                                                        )}
                                                    </div>
                                                    {s.lastError && (
                                                        <div className="text-[11px] text-rose-400 mt-1">
                                                            {s.lastError}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right font-bold text-[var(--foreground)] align-top whitespace-nowrap">
                                                    {s.verifiedCount || 0}/{s.targetCount || 50}
                                                </td>
                                                <td className="px-4 py-3 align-top whitespace-nowrap text-[11px] text-[var(--foreground-muted)]">
                                                    <span className="text-emerald-400">E:{s.easyCount || 0}</span>
                                                    {' • '}
                                                    <span className="text-amber-400">M:{s.mediumCount || 0}</span>
                                                    {' • '}
                                                    <span className="text-rose-400">H:{s.hardCount || 0}</span>
                                                </td>
                                                <td className="px-4 py-3 align-top">
                                                    <StatusPill status={s.verificationStatus} map={VERIFICATION_BADGES} />
                                                    {(s.rejectedCount || 0) > 0 && (
                                                        <div className="text-[10px] text-[var(--foreground-muted)] mt-1">
                                                            {s.rejectedCount} rejected/regen
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 align-top">
                                                    <StatusPill status={s.uploadStatus} map={UPLOAD_BADGES} />
                                                    <div className="text-[10px] text-[var(--foreground-muted)] mt-1">
                                                        {s.uploadedCount || 0}/{s.approvedCount || 0} saved
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 align-top">
                                                    <StatusPill status={s.status} />
                                                </td>
                                                <td className="px-4 py-3 text-right align-top whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        {s.status === 'failed' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRetrySession(s.sessionNumber)}
                                                                disabled={isRunningLoop || actionBusy}
                                                                className="px-2 py-1 rounded bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 text-[11px] font-semibold inline-flex items-center gap-1"
                                                                title="Retry Failed Session"
                                                            >
                                                                <RotateCcw className="w-3 h-3" />
                                                                Retry
                                                            </button>
                                                        )}
                                                        {(s.verifiedCount || 0) > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => openPreviewModal(s.sessionNumber)}
                                                                className="px-2 py-1 rounded bg-[var(--background)] border border-[var(--card-border)] hover:border-[#D19A45]/60 text-[11px] font-semibold inline-flex items-center gap-1"
                                                            >
                                                                <Eye className="w-3 h-3" />
                                                                Preview
                                                            </button>
                                                        )}
                                                        {canUploadSession && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUploadApproved(s.sessionNumber)}
                                                                disabled={uploadingDbScope !== null}
                                                                className="px-2 py-1 rounded bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 border border-emerald-500/30 text-[11px] font-semibold inline-flex items-center gap-1"
                                                            >
                                                                {uploadingDbScope === String(s.sessionNumber) ? (
                                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                                ) : (
                                                                    <Database className="w-3 h-3" />
                                                                )}
                                                                Upload
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Preview / Approve / Edit Questions Portal Modal */}
            {previewOpen && activeJob && createPortal(
                <div className="fixed inset-0 z-[1000] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="card w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden border border-[#D19A45]/30">
                        <div className="p-4 border-b border-[var(--card-border)] flex items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                    Preview &amp; Verify Generated Questions — {activeJob.category}
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)]">
                                    {activeJob.fileName} • {previewQuestions.length} matching staged question(s)
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleUploadApproved(previewSession)}
                                    disabled={uploadingDbScope !== null || previewQuestions.length === 0}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
                                >
                                    <Database className="w-3.5 h-3.5" />
                                    Upload Approved ({previewSession === 'all' ? 'All' : `Session ${previewSession}`})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setPreviewOpen(false);
                                        setEditingQuestion(null);
                                    }}
                                    className="p-1.5 rounded-lg hover:bg-[var(--background)] text-[var(--foreground-muted)]"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="p-3 border-b border-[var(--card-border)] grid grid-cols-1 sm:grid-cols-4 gap-2.5 bg-[var(--background)]/40">
                            <select
                                value={previewSession}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setPreviewSession(val);
                                    loadPreviewQuestions(activeJob.id, { session: val });
                                }}
                                className="input-field text-xs"
                            >
                                <option value="all">All Sessions</option>
                                {(activeJob.sessions || []).map(s => (
                                    <option key={s.sessionNumber} value={String(s.sessionNumber)}>
                                        Session {s.sessionNumber}: {s.title}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={previewDifficulty}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setPreviewDifficulty(val);
                                    loadPreviewQuestions(activeJob.id, { difficulty: val });
                                }}
                                className="input-field text-xs"
                            >
                                <option value="all">All Difficulties</option>
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>

                            <select
                                value={previewApproved}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setPreviewApproved(val);
                                    loadPreviewQuestions(activeJob.id, { approved: val });
                                }}
                                className="input-field text-xs"
                            >
                                <option value="all">All Approval States</option>
                                <option value="true">Approved Only</option>
                                <option value="false">Rejected / Excluded Only</option>
                            </select>

                            <div className="flex gap-1.5">
                                <input
                                    type="text"
                                    value={previewSearch}
                                    onChange={(e) => setPreviewSearch(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && loadPreviewQuestions(activeJob.id)}
                                    placeholder="Search question or topic..."
                                    className="input-field text-xs flex-1"
                                />
                                <button
                                    type="button"
                                    onClick={() => loadPreviewQuestions(activeJob.id)}
                                    className="btn-secondary px-2.5"
                                >
                                    <Search className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Questions Body */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {previewLoading ? (
                                <div className="flex items-center justify-center py-12 text-xs text-[var(--foreground-muted)]">
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                    Loading staged questions...
                                </div>
                            ) : previewQuestions.length === 0 ? (
                                <div className="text-center py-12 text-xs text-[var(--foreground-muted)]">
                                    No staged questions match the current filters.
                                </div>
                            ) : (
                                previewQuestions.map((q, idx) => {
                                    const isEditing = editingQuestion?.uid === q.uid;
                                    return (
                                        <div
                                            key={q.uid}
                                            className={`p-4 rounded-xl border ${
                                                q.approved === false
                                                    ? 'border-rose-500/30 bg-rose-500/5 opacity-75'
                                                    : 'border-[var(--card-border)] bg-[var(--background)]/50'
                                            }`}
                                        >
                                            {isEditing ? (
                                                <form onSubmit={handleSaveQuestionEdit} className="space-y-3">
                                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                                        <input
                                                            type="text"
                                                            value={editingQuestion.topic}
                                                            onChange={(e) => setEditingQuestion(p => ({ ...p, topic: e.target.value }))}
                                                            placeholder="Topic"
                                                            className="input-field text-xs"
                                                        />
                                                        <select
                                                            value={editingQuestion.difficulty}
                                                            onChange={(e) => setEditingQuestion(p => ({ ...p, difficulty: e.target.value }))}
                                                            className="input-field text-xs"
                                                        >
                                                            <option value="Easy">Easy</option>
                                                            <option value="Medium">Medium</option>
                                                            <option value="Hard">Hard</option>
                                                        </select>
                                                        <input
                                                            type="text"
                                                            value={editingQuestion.source_page}
                                                            onChange={(e) => setEditingQuestion(p => ({ ...p, source_page: e.target.value }))}
                                                            placeholder="Source Page"
                                                            className="input-field text-xs"
                                                        />
                                                    </div>
                                                    <textarea
                                                        rows={2}
                                                        value={editingQuestion.question_text}
                                                        onChange={(e) => setEditingQuestion(p => ({ ...p, question_text: e.target.value }))}
                                                        className="input-field w-full text-xs"
                                                        required
                                                    />
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        {(editingQuestion.options || []).map((opt, optIdx) => (
                                                            <input
                                                                key={optIdx}
                                                                type="text"
                                                                value={opt}
                                                                onChange={(e) => {
                                                                    const nextVal = e.target.value;
                                                                    setEditingQuestion((p) => {
                                                                        const nextOpts = [...p.options];
                                                                        const wasCorrect = p.correct_answer === nextOpts[optIdx];
                                                                        nextOpts[optIdx] = nextVal;
                                                                        return {
                                                                            ...p,
                                                                            options: nextOpts,
                                                                            correct_answer: wasCorrect ? nextVal : p.correct_answer
                                                                        };
                                                                    });
                                                                }}
                                                                className="input-field text-xs"
                                                                required
                                                            />
                                                        ))}
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        <select
                                                            value={editingQuestion.correct_answer}
                                                            onChange={(e) => setEditingQuestion(p => ({ ...p, correct_answer: e.target.value }))}
                                                            className="input-field text-xs"
                                                        >
                                                            {(editingQuestion.options || []).map((opt, optIdx) => (
                                                                <option key={optIdx} value={opt}>
                                                                    Correct: {opt}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <input
                                                            type="text"
                                                            value={editingQuestion.explanation}
                                                            onChange={(e) => setEditingQuestion(p => ({ ...p, explanation: e.target.value }))}
                                                            placeholder="Explanation"
                                                            className="input-field text-xs"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingQuestion(null)}
                                                            className="btn-secondary text-xs px-3 py-1"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            disabled={savingEdit}
                                                            className="btn-primary text-xs px-3 py-1 inline-flex items-center gap-1"
                                                        >
                                                            <Save className="w-3.5 h-3.5" />
                                                            {savingEdit ? 'Saving...' : 'Save Changes'}
                                                        </button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <div className="space-y-2">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                                                            <span className="font-bold text-[#D19A45]">#{idx + 1}</span>
                                                            <span className="px-2 py-0.5 rounded bg-[#193D35]/60 text-emerald-300 font-semibold">
                                                                Session {q.sessionNumber}
                                                            </span>
                                                            <span className="px-2 py-0.5 rounded bg-[var(--card-bg)] border border-[var(--card-border)]">
                                                                {q.difficulty}
                                                            </span>
                                                            {q.topic && (
                                                                <span className="px-2 py-0.5 rounded bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--foreground-muted)]">
                                                                    {q.topic}
                                                                </span>
                                                            )}
                                                            {q.source_page && (
                                                                <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400">
                                                                    Page {q.source_page}
                                                                </span>
                                                            )}
                                                            {q.uploaded && (
                                                                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-semibold">
                                                                    Saved in DB
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-1.5 shrink-0">
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingQuestion({
                                                                    ...q,
                                                                    options: [...(q.options || ['', '', '', ''])]
                                                                })}
                                                                disabled={q.uploaded}
                                                                className="px-2 py-1 rounded bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#D19A45]/60 text-[11px] inline-flex items-center gap-1 disabled:opacity-40"
                                                            >
                                                                <Edit3 className="w-3 h-3" />
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleToggleApprove(q)}
                                                                disabled={q.uploaded}
                                                                className={`px-2 py-1 rounded text-[11px] font-semibold border disabled:opacity-40 ${
                                                                    q.approved === false
                                                                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                                                        : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                                                                }`}
                                                            >
                                                                {q.approved === false ? 'Approve' : 'Exclude'}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <p className="text-xs font-semibold text-[var(--foreground)] leading-relaxed">
                                                        {q.question_text}
                                                    </p>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                                        {(q.options || []).map((opt, optIdx) => {
                                                            const isCorrect = opt === q.correct_answer;
                                                            return (
                                                                <div
                                                                    key={optIdx}
                                                                    className={`px-2.5 py-1.5 rounded-lg text-[11px] border ${
                                                                        isCorrect
                                                                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-semibold'
                                                                            : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--foreground-muted)]'
                                                                    }`}
                                                                >
                                                                    <span className="font-bold mr-1.5">{String.fromCharCode(65 + optIdx)}.</span>
                                                                    {opt}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>

                                                    <p className="text-[11px] text-[var(--foreground-muted)] italic">
                                                        Explanation: {q.explanation}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}
