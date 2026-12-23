import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { toast } from '../../services/notificationService';
import { dialog } from '../../services/dialogService';
import {
    Plus, Trash2, Save, X, Edit2, Users,
    ShieldCheck, Search, BookOpen, FolderOpen, Upload, Download, FileText, Layers,
    ChevronDown, Sparkles, Sliders, Percent, Shuffle, HelpCircle, AlertCircle,
    CheckCircle2, RefreshCw, Bot, BarChart3, TrendingUp, Award, Activity,
    Eye, EyeOff, Shield, UserCheck, Wrench, Clock, Volume2, Palette, Gamepad2, Cpu, Globe
} from 'lucide-react';
import AdminGamesManagement from './components/AdminGamesManagement';
import AdminBlogManagement from './components/AdminBlogManagement';
import AdminKnowledgeBase from './components/AdminKnowledgeBase';
import AdminVerificationReports from './components/AdminVerificationReports';
import AdminAiControls from './components/AdminAiControls';
import AdminBookQuizGenerator from './components/AdminBookQuizGenerator';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import dashboardService from '../../services/dashboardService';
import settingsService from '../../services/settingsService';
import usePageSeo from '../../hooks/usePageSeo';

const defaultQuizOptions = {
    appName: 'HangBug',
    passingScore: 70, // percentage
    certificatePassingScore: 70,
    maxQuestions: 999, // default all session questions
    randomizeQuestions: true,
    shuffleOptions: false,
    instantFeedback: true,
    allowRetries: true,
    negativeMarking: false,
    showExplanations: true,
    quizTimerEnabled: false,
    quizTimerSeconds: 60,
    adsEnabled: true,
    maintenanceMode: false,
    maintenanceMessage: "HangBug is undergoing scheduled upgrades and maintenance. We'll be back online momentarily!",
    certificateEnabled: true,
    leaderboardEnabled: true,
    primaryColor: '#193D35',
    secondaryColor: '#FFFFFF'
};

const AdminDashboard = () => {
    usePageSeo({
        title: 'Admin Console: Questions & Platform Control — Hangbug',
        noindex: true,
        disableStructuredData: true
    });
    const { user } = useAuth();
    const { refreshSettings } = useSettings();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [activeTab, setActiveTab] = useState(() => searchParams.get('tab') || 'overview');
    const [period, setPeriod] = useState('30d');

    // Analytics State
    const [adminData, setAdminData] = useState(null);
    const [loadingAnalytics, setLoadingAnalytics] = useState(true);
    const [analyticsError, setAnalyticsError] = useState(null);

    // Questions State
    const [questions, setQuestions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');

    // Category Deletion State
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [deleteAssociatedQuestions, setDeleteAssociatedQuestions] = useState(true);
    const [isDeletingCategory, setIsDeletingCategory] = useState(false);
    const [categorySearchQuery, setCategorySearchQuery] = useState('');

    // Central Platform & Quiz Settings State
    const [quizOptions, setQuizOptions] = useState(defaultQuizOptions);
    const [_loadingSettings, setLoadingSettings] = useState(false);

    // Question Modal State
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingQuestionId, setEditingQuestionId] = useState(null);
    const [category, setCategory] = useState('');
    const [session, setSession] = useState(1);
    const [questionText, setQuestionText] = useState('');
    const [options, setOptions] = useState(['', '', '', '']);
    const [correctAnswer, setCorrectAnswer] = useState('');
    const [explanation, setExplanation] = useState('');
    const [selectedSessionFilter, setSelectedSessionFilter] = useState('all');

    // Import / Export State
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
    const [importFile, setImportFile] = useState(null);
    const [isImporting, setIsImporting] = useState(false);

    // Category Management State
    const [newCategory, setNewCategory] = useState('');
    const [editingCategoryId, setEditingCategoryId] = useState(null);

    // AI Generation & Tech Coverage State
    const [aiTopic, setAiTopic] = useState(() => searchParams.get('topic') || '');
    const [aiSession, setAiSession] = useState(1);
    const [aiCount, setAiCount] = useState(() => {
        const raw = parseInt(searchParams.get('count') || '5', 10);
        return [3, 5, 10, 15, 20].includes(raw) ? raw : 5;
    });
    const [aiDifficulty, setAiDifficulty] = useState('mixed');
    const [isGeneratingAi, setIsGeneratingAi] = useState(false);
    const [coverageSummary, setCoverageSummary] = useState(null);
    const [isSeedingHighDemand, setIsSeedingHighDemand] = useState(false);
    const [seedingCategoryName, setSeedingCategoryName] = useState(null);
    const [isDisablingEmpty, setIsDisablingEmpty] = useState(false);

    const fetchSettings = useCallback(async () => {
        setLoadingSettings(true);
        try {
            const data = await settingsService.getSettings();
            if (data) {
                setQuizOptions(prev => ({ ...prev, ...(data?.data && typeof data.data === 'object' ? data.data : data) }));
            }
        } catch (err) {
            console.error('Failed to load central settings:', err);
        } finally {
            setLoadingSettings(false);
        }
    }, []);

    const fetchAnalytics = useCallback(async () => {
        setLoadingAnalytics(true);
        setAnalyticsError(null);
        try {
            const res = await dashboardService.getAdminDashboard(period);
            if (res.success && res.data) {
                setAdminData(res.data);
            } else {
                throw new Error(res.message || 'Failed to load admin metrics');
            }
        } catch (err) {
            console.error('[Admin Analytics Error]:', err);
            setAnalyticsError('Unable to load admin dashboard data.');
        } finally {
            setLoadingAnalytics(false);
        }
    }, [period]);

    const fetchQuestions = async () => {
        try {
            const qRes = await axios.get('/questions');
            if (Array.isArray(qRes.data)) {
                setQuestions(qRes.data);
            }
        } catch (err) {
            console.error('Failed to fetch questions:', err);
        }
    };

    const fetchCategories = async () => {
        try {
            const cRes = await axios.get('/categories');
            if (Array.isArray(cRes.data)) {
                setCategories(cRes.data);
                if (cRes.data.length > 0) {
                    setCategory(prev => prev || cRes.data[0].name);
                    setAiTopic(prev => prev || cRes.data[0].name);
                }
            }
        } catch (err) {
            console.error('Failed to fetch categories:', err);
        }
    };

    const fetchQuestionCoverage = useCallback(async () => {
        try {
            const res = await axios.get('/admin/questions/coverage');
            if (res.data?.success) {
                setCoverageSummary(res.data);
            }
        } catch {
            // Optional admin coverage helper; fallback gracefully to categories state
        }
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/auth/users');
            if (res.data?.users && Array.isArray(res.data.users)) {
                setAllUsers(res.data.users);
            } else if (Array.isArray(res.data)) {
                setAllUsers(res.data);
            }
        } catch { /* silent */ }
    };

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }
        fetchSettings();
        fetchAnalytics();
        fetchQuestions();
        fetchCategories();
        fetchQuestionCoverage();
        if (activeTab === 'users') fetchUsers();
    }, [user, navigate, activeTab, fetchAnalytics, fetchSettings, fetchQuestionCoverage]);

    useEffect(() => {
        const tabParam = searchParams.get('tab');
        const topicParam = searchParams.get('topic');
        const countParam = searchParams.get('count');
        const categoryParam = searchParams.get('category');
        const openNewParam = searchParams.get('openNew');

        if (tabParam) {
            setActiveTab(tabParam);
        }
        if (topicParam) {
            setAiTopic(topicParam);
        }
        if (countParam) {
            const parsedCount = parseInt(countParam, 10);
            if ([3, 5, 10, 15, 20].includes(parsedCount)) {
                setAiCount(parsedCount);
            }
        }
        if (categoryParam) {
            setSelectedCategoryFilter(categoryParam);
            setCategory(categoryParam);
        }
        if (openNewParam === '1' || openNewParam === 'true') {
            setEditingQuestionId(null);
            setIsFormOpen(true);
        }
    }, [searchParams]);

    const handleSaveQuizOptions = async (e) => {
        e.preventDefault();
        try {
            const saved = await settingsService.updateSettings(quizOptions);
            setQuizOptions(prev => ({ ...prev, ...(saved?.data && typeof saved.data === 'object' ? saved.data : saved) }));
            await refreshSettings();
            toast.success("Platform settings and quiz options saved to MongoDB Atlas!");
        } catch {
            toast.error("Failed to save platform settings.");
        }
    };

    const openQuestionModal = (question = null, overrideCategory = null) => {
        if (question) {
            setEditingQuestionId(question.id);
            setCategory(question.category);
            setSession(question.session || 1);
            setQuestionText(question.question_text);
            let parsedOptions = question.options;
            if (typeof parsedOptions === 'string') {
                try { parsedOptions = JSON.parse(parsedOptions); } catch { parsedOptions = ['', '', '', '']; }
            }
            const safeOptions = Array.isArray(parsedOptions) && parsedOptions.length >= 2 ? parsedOptions : ['', '', '', ''];
            setOptions(safeOptions);
            const rawCorrect = String(question.correct_answer || '').trim();
            let resolvedCorrect = rawCorrect;
            if (rawCorrect && !safeOptions.includes(rawCorrect)) {
                const exactIdx = safeOptions.findIndex(o => String(o || '').trim() === rawCorrect);
                if (exactIdx !== -1) {
                    resolvedCorrect = safeOptions[exactIdx];
                } else if (/^[a-d]$/i.test(rawCorrect)) {
                    const letterIdx = rawCorrect.toUpperCase().charCodeAt(0) - 65;
                    if (letterIdx >= 0 && letterIdx < safeOptions.length) {
                        resolvedCorrect = safeOptions[letterIdx];
                    }
                } else if (/^\d+$/.test(rawCorrect)) {
                    const digitIdx = parseInt(rawCorrect, 10);
                    if (digitIdx >= 0 && digitIdx < safeOptions.length) {
                        resolvedCorrect = safeOptions[digitIdx];
                    }
                }
            }
            setCorrectAnswer(resolvedCorrect);
            setExplanation(question.explanation || '');
        } else {
            setEditingQuestionId(null);
            setSession(1);
            setQuestionText('');
            setOptions(['', '', '', '']);
            setCorrectAnswer('');
            setExplanation('');
            if (overrideCategory) {
                setCategory(overrideCategory);
            } else if (categories.length > 0) {
                setCategory(categories[0].name);
            }
        }
        setIsFormOpen(true);
    };

    const handleOptionChange = (index, value) => {
        const newOpts = [...options];
        const oldValue = newOpts[index];
        newOpts[index] = value;
        setOptions(newOpts);
        if (correctAnswer === oldValue) {
            setCorrectAnswer(value);
        }
    };

    const handleAddOption = () => {
        if (options.length >= 6) return toast.info("Maximum 6 options allowed per question.");
        setOptions([...options, '']);
    };

    const handleRemoveOption = (index) => {
        if (options.length <= 2) return toast.info("At least 2 options are required.");
        const removedValue = options[index];
        const newOpts = options.filter((_, idx) => idx !== index);
        setOptions(newOpts);
        if (correctAnswer === removedValue) {
            setCorrectAnswer('');
        }
    };

    const handleSubmitQuestion = async (e) => {
        e.preventDefault();
        const validOptions = options.map(o => o.trim()).filter(Boolean);
        if (validOptions.length < 2) {
            return toast.error("Please provide at least 2 valid options.");
        }
        if (!correctAnswer || !validOptions.includes(correctAnswer)) {
            return toast.error("Please select a valid correct answer from the options.");
        }

        try {
            const payload = {
                category,
                session: parseInt(session, 10) || 1,
                question_text: questionText,
                options: validOptions,
                correct_answer: correctAnswer,
                explanation
            };
            if (editingQuestionId) {
                await axios.put(`/questions/${editingQuestionId}`, payload);
                toast.success("Question updated successfully.");
            } else {
                await axios.post('/questions', payload);
                toast.success("Question created successfully.");
            }
            setIsFormOpen(false);
            fetchQuestions();
            fetchCategories();
            fetchQuestionCoverage();
            fetchAnalytics();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to save question.");
        }
    };

    const handleDeleteQuestion = async (id) => {
        await dialog.confirmDelete({
            title: 'Delete Question?',
            message: 'Are you sure you want to delete this question from the question bank?',
            confirmText: 'Delete Question',
            loadingText: 'Deleting...',
            permanent: true,
            onConfirm: async () => {
                try {
                    await axios.delete(`/questions/${id}`);
                    toast.success("Question deleted.");
                    fetchQuestions();
                    fetchCategories();
                    fetchQuestionCoverage();
                    fetchAnalytics();
                } catch (err) {
                    const msg = err.response?.data?.message || "Failed to delete question.";
                    toast.error(msg);
                    throw new Error(msg);
                }
            },
        });
    };

    const handleAddOrUpdateCategory = async (e) => {
        e.preventDefault();
        if (!newCategory.trim()) return;
        try {
            if (editingCategoryId) {
                const res = await axios.put(`/categories/${editingCategoryId}`, { name: newCategory.trim() });
                toast.success(res.data?.message || "Category updated.");
            } else {
                const res = await axios.post('/categories', { name: newCategory.trim() });
                toast.success(res.data?.message || "Category created.");
            }
            setNewCategory('');
            setEditingCategoryId(null);
            await fetchCategories();
            fetchQuestionCoverage();
            fetchAnalytics();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to save category.");
        }
    };

    const openDeleteCategoryModal = (cat) => {
        if (!cat) return;
        setCategoryToDelete(cat);
        setDeleteAssociatedQuestions(true);
    };

    const confirmDeleteCategory = async () => {
        if (!categoryToDelete) return;
        setIsDeletingCategory(true);
        try {
            const res = await axios.delete(`/categories/${categoryToDelete.id}?deleteQuestions=${deleteAssociatedQuestions}`);
            toast.success(res.data?.message || `Category "${categoryToDelete.name}" deleted.`);

            if (selectedCategoryFilter.toLowerCase() === categoryToDelete.name.toLowerCase()) {
                setSelectedCategoryFilter('all');
            }
            if (category && category.toLowerCase() === categoryToDelete.name.toLowerCase()) {
                setCategory('');
            }
            if (editingCategoryId === categoryToDelete.id) {
                setEditingCategoryId(null);
                setNewCategory('');
            }

            setCategoryToDelete(null);
            await Promise.all([
                fetchCategories(),
                fetchQuestions(),
                fetchQuestionCoverage(),
                fetchAnalytics()
            ]);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to delete category.");
        } finally {
            setIsDeletingCategory(false);
        }
    };

    const handleDeleteUser = async (userId) => {
        const target = allUsers.find(u => u.id === userId);
        await dialog.confirmDelete({
            title: 'Delete User Account?',
            message: 'Are you sure you want to permanently remove this user from the database?',
            itemName: target ? `${target.name || 'User'} (${target.email})` : '',
            confirmText: 'Delete User',
            loadingText: 'Deleting...',
            permanent: true,
            onConfirm: async () => {
                try {
                    await axios.delete(`/admin/users/${userId}`);
                    toast.success("User deleted successfully.");
                    await fetchUsers();
                    fetchAnalytics();
                } catch (err) {
                    const msg = err.response?.data?.message || "Failed to delete user.";
                    toast.error(msg);
                    throw new Error(msg);
                }
            },
        });
    };

    const handleToggleUserRole = async (targetUser) => {
        const currentRole = String(targetUser.role || '').trim().toLowerCase() === 'admin' ? 'admin' : 'user';
        const nextRole = currentRole === 'admin' ? 'user' : 'admin';
        const isPromote = nextRole === 'admin';
        const actionVerb = isPromote ? 'promote this user to Admin' : 'demote this admin to User';
        await dialog.warning({
            title: isPromote ? 'Promote to Administrator?' : 'Demote to Standard User?',
            message: `Are you sure you want to ${actionVerb}?`,
            itemName: targetUser.name ? `${targetUser.name} (${targetUser.email})` : targetUser.email,
            confirmText: isPromote ? 'Promote to Admin' : 'Demote to User',
            loadingText: 'Updating role...',
            onConfirm: async () => {
                try {
                    const res = await axios.put(`/admin/users/${targetUser.id}/role`, { role: nextRole });
                    toast.success(res.data?.message || `User role updated to ${nextRole}.`);
                    setAllUsers(prev => prev.map(u => u.id === targetUser.id ? { ...u, role: nextRole } : u));
                    await fetchUsers();
                } catch (err) {
                    const msg = err.response?.data?.message || "Failed to update user role.";
                    toast.error(msg);
                    throw new Error(msg);
                }
            },
        });
    };

    const handleToggleCategory = async (cat) => {
        try {
            const nextStatus = cat.isEnabled === false ? true : false;
            await axios.put(`/categories/${cat.id}`, { isEnabled: nextStatus });
            toast.success(`Category "${cat.name}" is now ${nextStatus ? 'active' : 'disabled'}.`);
            await fetchCategories();
            fetchQuestionCoverage();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update category status.");
        }
    };

    const handleGenerateAiQuestions = async (e) => {
        e.preventDefault();
        if (!aiTopic) return toast.error("Please enter or select a topic.");
        setIsGeneratingAi(true);
        try {
            const res = await axios.post('/questions/generate', {
                topic: aiTopic,
                session: parseInt(aiSession, 10) || 1,
                count: Number(aiCount),
                difficulty: aiDifficulty
            }, { timeout: 60000 });
            toast.success(res.data.message || `Generated ${aiCount} questions for ${aiTopic}!`);
            fetchQuestions();
            fetchCategories();
            fetchQuestionCoverage();
            fetchAnalytics();
            setActiveTab('questions');
        } catch (err) {
            toast.error(err.response?.data?.message || "AI generation failed. Please try again.");
        } finally {
            setIsGeneratingAi(false);
        }
    };

    const handleSeedHighDemand = async (targetCategories = null, includeLowCoverage = false) => {
        const isSingle = Array.isArray(targetCategories) && targetCategories.length === 1;
        setIsSeedingHighDemand(true);
        setSeedingCategoryName(isSingle ? targetCategories[0] : 'ALL');
        try {
            const res = await axios.post('/admin/questions/seed-high-demand', {
                ...(Array.isArray(targetCategories) && targetCategories.length > 0
                    ? { categories: targetCategories, onlyEmpty: false }
                    : { onlyEmpty: true, includeLowCoverage })
            }, { timeout: 60000 });
            toast.success(res.data?.message || 'High-demand quiz questions populated!');
            await Promise.all([
                fetchQuestions(),
                fetchCategories(),
                fetchQuestionCoverage(),
                fetchAnalytics()
            ]);
            if (isSingle) {
                setSelectedCategoryFilter(targetCategories[0]);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to populate starter questions.');
        } finally {
            setIsSeedingHighDemand(false);
            setSeedingCategoryName(null);
        }
    };

    const handleDisableEmptyCategories = async (categoryIds = null, onlyNonStarter = true) => {
        setIsDisablingEmpty(true);
        try {
            const res = await axios.post('/admin/technologies/disable-empty', {
                ...(Array.isArray(categoryIds) && categoryIds.length > 0
                    ? { categoryIds }
                    : { onlyNonStarter })
            }, { timeout: 30000 });
            toast.success(res.data?.message || 'Unused/duplicate empty categories disabled.');
            await Promise.all([
                fetchCategories(),
                fetchQuestionCoverage(),
                fetchAnalytics()
            ]);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to disable empty categories.');
        } finally {
            setIsDisablingEmpty(false);
        }
    };

    const launchAiGeneratorForTopic = (topicName, recommendedCount = 15) => {
        setAiTopic(topicName);
        setAiSession(1);
        setAiCount(recommendedCount);
        setActiveTab('ai');
    };

    const handleImportQuestions = async (e) => {
        e.preventDefault();
        if (!importFile) return toast.error("Please select a file.");
        const formData = new FormData();
        formData.append('file', importFile);
        setIsImporting(true);
        try {
            const res = await axios.post('/questions/import', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success(res.data.message);
            setIsImportModalOpen(false);
            setImportFile(null);
            fetchQuestions();
            fetchCategories();
            fetchQuestionCoverage();
            fetchAnalytics();
        } catch (error) {
            toast.error(error.response?.data?.message || "Import failed.");
        } finally {
            setIsImporting(false);
        }
    };

    const downloadTemplate = () => {
        const headers = ['category', 'session', 'question', 'option1', 'option2', 'option3', 'option4', 'correct_answer', 'difficulty'];
        const sampleRows = [
            ['JavaScript', '1', 'What is the type of NaN?', 'number', 'string', 'undefined', 'object', 'number', 'beginner'],
            ['Python', '1', 'Which keyword defines a function?', 'func', 'define', 'def', 'function', 'def', 'beginner']
        ];
        const csvContent = [headers.join(','), ...sampleRows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', 'questions_template.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleExportQuestions = async (format) => {
        try {
            const response = await axios.get(`/questions/export?format=${format}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `questions_export.${format}`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success(`Exported as ${format.toUpperCase()}`);
        } catch (error) {
            toast.error(error.response?.data?.message || "Export failed.");
        }
    };

    const filteredQuestions = questions.filter(q => {
        const matchesCategory = selectedCategoryFilter === 'all' || (q.category || '').toLowerCase() === selectedCategoryFilter.toLowerCase();
        const matchesSession = selectedSessionFilter === 'all' || String(q.session || 1) === String(selectedSessionFilter);
        const query = (searchQuery || '').trim().toLowerCase();
        const matchesSearch = !query ||
            (q.question_text || '').toLowerCase().includes(query) ||
            (q.category || '').toLowerCase().includes(query) ||
            (q.correct_answer || '').toLowerCase().includes(query);
        return matchesCategory && matchesSession && matchesSearch;
    });

    const uniqueSessions = [...new Set(
        (selectedCategoryFilter === 'all'
            ? questions
            : questions.filter(q => (q.category || '').toLowerCase() === selectedCategoryFilter.toLowerCase())
        ).map(q => q.session || 1)
    )].sort((a, b) => a - b);

    const _difficultyBadge = (d) => {
        const map = {
            expert: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200 dark:border-amber-500/20',
            intermediate: 'bg-[#EAF5F2] text-black border-[#D4EBE5]',
            beginner: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20',
        };
        return map[d] || map.beginner;
    };

    const stats = adminData?.stats || {
        totalUsers: 0,
        totalTechnologies: 0,
        totalQuestions: 0,
        totalAttempts: 0,
        totalCertificates: 0,
        passedAttempts: 0,
        failedAttempts: 0,
        averageScore: 0
    };

    const userGrowth = adminData?.userGrowth || [];
    const quizActivity = adminData?.quizActivity || [];
    const popularTechnologies = adminData?.popularTechnologies || [];
    const recentUsers = adminData?.recentUsers || [];
    const recentAttempts = adminData?.recentAttempts || [];

    const maxGrowthUsers = Math.max(...userGrowth.map(g => g.users), 1);
    const maxActivityAttempts = Math.max(...quizActivity.map(a => a.attempts), 1);

    return (
        <div className="animate-fade-up max-w-7xl mx-auto space-y-6">
            {/* Top Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="badge-emerald mb-2 inline-flex items-center gap-1.5">
                        <ShieldCheck size={12} /> Admin Control Center
                    </div>
                    <h1 className="text-2xl lg:text-3xl font-display font-bold text-[var(--foreground)]">
                        Admin <span className="text-gradient">Quiz Suite & Analytics</span>
                    </h1>
                    <p className="text-sm text-[var(--foreground-muted)] mt-1">
                        Real-time database metrics, questions bank, AI generation, and candidate activity.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => navigate('/dashboard/seo')}
                        className="btn-secondary text-xs py-2 cursor-pointer"
                    >
                        <Globe size={14} className="text-[#2F806B]" /> SEO &amp; Growth
                    </button>
                    <div className="relative">
                        <button onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)} className="btn-secondary text-xs py-2">
                            <Download size={14} /> Export <ChevronDown size={12} />
                        </button>
                        {isExportDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-40 glass rounded-2xl shadow-xl z-50 overflow-hidden border border-[var(--card-border)] animate-scale-in">
                                <button onClick={() => { handleExportQuestions('csv'); setIsExportDropdownOpen(false); }}
                                    className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--muted-bg)] transition-all flex items-center gap-2">
                                    <FileText size={14} /> Export as CSV
                                </button>
                                <button onClick={() => { handleExportQuestions('xlsx'); setIsExportDropdownOpen(false); }}
                                    className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--muted-bg)] transition-all flex items-center gap-2 border-t border-[var(--card-border)]">
                                    <Layers size={14} /> Export as XLSX
                                </button>
                                <button onClick={() => { handleExportQuestions('docx'); setIsExportDropdownOpen(false); }}
                                    className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--muted-bg)] transition-all flex items-center gap-2 border-t border-[var(--card-border)]">
                                    <FileText size={14} /> Export as DOCX
                                </button>
                            </div>
                        )}
                    </div>
                    <button onClick={() => setIsImportModalOpen(true)} className="btn-secondary text-xs py-2">
                        <Upload size={14} /> Import File
                    </button>
                    <button onClick={() => openQuestionModal(null)} className="btn-primary text-xs py-2">
                        <Plus size={14} /> New Question
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-[var(--card-border)] overflow-x-auto pb-1">
                {[
                    { id: 'overview', label: 'Analytics & Overview', icon: BarChart3 },
                    { id: 'book-quiz-generator', label: 'PDF Book Generator', icon: FileText, highlight: true },
                    { id: 'knowledge-base', label: 'AI Knowledge Base', icon: BookOpen, highlight: true },
                    { id: 'verification-reports', label: 'AI Verification Reports', icon: ShieldCheck, highlight: true },
                    { id: 'ai-controls', label: 'AI Models & Usage', icon: Cpu, highlight: true },
                    { id: 'questions', label: 'Questions Bank', icon: BookOpen, count: stats.totalQuestions || questions.length },
                    { id: 'games', label: 'Mini Games', icon: Gamepad2 },
                    { id: 'blog', label: 'Blog & Articles', icon: FileText },
                    { id: 'settings', label: 'Quiz Rules & Options', icon: Sliders },
                    { id: 'ai', label: 'AI Generator', icon: Bot, highlight: true },
                    { id: 'categories', label: 'Categories', icon: FolderOpen, count: stats.totalTechnologies || categories.length },
                    { id: 'users', label: 'User Directory', icon: Users, count: stats.totalUsers || allUsers.length }
                ].map((tab) => {
                    const Icon = tab.icon;
                    const isSelected = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id);
                                if (tab.id === 'users') fetchUsers();
                            }}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                                isSelected
                                    ? 'bg-[#193D35] text-white shadow-md'
                                    : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--muted-bg)]'
                            }`}
                        >
                            <Icon size={15} className={tab.highlight ? 'text-[#D19A45]' : ''} />
                            {tab.label}
                            {tab.count !== undefined && tab.count !== null && (
                                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                                    isSelected ? 'bg-white/20 text-white' : 'bg-[var(--muted-bg)] text-[var(--foreground-muted)]'
                                }`}>
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* TAB 0: ANALYTICS & OVERVIEW */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {analyticsError && !adminData && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-700 text-xs flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <AlertCircle size={16} />
                                <span>{analyticsError}</span>
                            </div>
                            <button onClick={fetchAnalytics} className="btn-secondary text-xs py-1 px-3">Retry</button>
                        </div>
                    )}
                    {/* Period Filter & Refresh Header */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[var(--foreground)] uppercase tracking-wider">Metrics Period:</span>
                            <div className="flex items-center bg-[var(--muted-bg)] p-1 rounded-xl border border-[var(--card-border)]">
                                {[
                                    { id: '7d', label: 'Last 7 Days' },
                                    { id: '30d', label: 'Last 30 Days' },
                                    { id: 'year', label: 'Last Year' }
                                ].map(p => (
                                    <button
                                        key={p.id}
                                        onClick={() => setPeriod(p.id)}
                                        className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                                            period === p.id
                                                ? 'bg-[#193D35] text-white shadow-xs'
                                                : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
                                        }`}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={fetchAnalytics}
                            disabled={loadingAnalytics}
                            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
                        >
                            <RefreshCw size={13} className={loadingAnalytics ? 'animate-spin' : ''} />
                            Refresh Live DB
                        </button>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="card p-4 rounded-2xl flex items-center gap-3.5 group hover:-translate-y-0.5 transition-all duration-300">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#193D35] to-[#42665B] flex items-center justify-center shadow-lg shrink-0">
                                <Users size={18} className="text-white" />
                            </div>
                            <div>
                                <p className="text-xl font-display font-extrabold text-[var(--foreground)]">{stats.totalUsers}</p>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Total Users</p>
                            </div>
                        </div>

                        <div className="card p-4 rounded-2xl flex items-center gap-3.5 group hover:-translate-y-0.5 transition-all duration-300">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#42665B] to-[#193D35] flex items-center justify-center shadow-lg shrink-0">
                                <FolderOpen size={18} className="text-white" />
                            </div>
                            <div>
                                <p className="text-xl font-display font-extrabold text-[var(--foreground)]">{stats.totalTechnologies}</p>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Technologies</p>
                            </div>
                        </div>

                        <div className="card p-4 rounded-2xl flex items-center gap-3.5 group hover:-translate-y-0.5 transition-all duration-300">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#193D35] to-[#D19A45] flex items-center justify-center shadow-lg shrink-0">
                                <BookOpen size={18} className="text-white" />
                            </div>
                            <div>
                                <p className="text-xl font-display font-extrabold text-[var(--foreground)]">{stats.totalQuestions}</p>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Total Questions</p>
                            </div>
                        </div>

                        <div className="card p-4 rounded-2xl flex items-center gap-3.5 group hover:-translate-y-0.5 transition-all duration-300">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#D19A45] to-[#42665B] flex items-center justify-center shadow-lg shrink-0">
                                <Activity size={18} className="text-white" />
                            </div>
                            <div>
                                <p className="text-xl font-display font-extrabold text-[var(--foreground)]">{stats.totalAttempts}</p>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Quiz Attempts</p>
                            </div>
                        </div>

                        <div className="card p-4 rounded-2xl flex items-center gap-3.5 group hover:-translate-y-0.5 transition-all duration-300">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#193D35] to-[#42665B] flex items-center justify-center shadow-lg shrink-0">
                                <Award size={18} className="text-white" />
                            </div>
                            <div>
                                <p className="text-xl font-display font-extrabold text-[var(--foreground)]">{stats.totalCertificates}</p>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Certificates</p>
                            </div>
                        </div>

                        <div className="card p-4 rounded-2xl flex items-center gap-3.5 group hover:-translate-y-0.5 transition-all duration-300">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#42665B] to-[#193D35] flex items-center justify-center shadow-lg shrink-0">
                                <CheckCircle2 size={18} className="text-white" />
                            </div>
                            <div>
                                <p className="text-xl font-display font-extrabold text-[var(--foreground)]">{stats.passedAttempts}</p>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Passed Quizzes</p>
                            </div>
                        </div>

                        <div className="card p-4 rounded-2xl flex items-center gap-3.5 group hover:-translate-y-0.5 transition-all duration-300">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#193D35] to-[#D19A45] flex items-center justify-center shadow-lg shrink-0">
                                <BarChart3 size={18} className="text-white" />
                            </div>
                            <div>
                                <p className="text-xl font-display font-extrabold text-[var(--foreground)]">{stats.averageScore}%</p>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Average Score</p>
                            </div>
                        </div>

                        <div className="card p-4 rounded-2xl flex items-center gap-3.5 group hover:-translate-y-0.5 transition-all duration-300">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#D19A45] to-[#42665B] flex items-center justify-center shadow-lg shrink-0">
                                <TrendingUp size={18} className="text-white" />
                            </div>
                            <div>
                                <p className="text-xl font-display font-extrabold text-[var(--foreground)]">
                                    {stats.totalAttempts > 0 ? Math.round((stats.passedAttempts / stats.totalAttempts) * 100) : 0}%
                                </p>
                                <p className="text-[10px] font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Pass Rate</p>
                            </div>
                        </div>
                    </div>

                    {/* Charts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* User Growth Chart */}
                        <div className="card p-6 rounded-2xl space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <TrendingUp size={16} className="text-[#193D35]" />
                                    <h3 className="text-sm font-bold text-[var(--foreground)]">User Registration Growth</h3>
                                </div>
                                <span className="text-[10px] font-medium text-[var(--foreground-muted)]">{userGrowth.length} data points</span>
                            </div>

                            {userGrowth.length > 0 ? (
                                <div className="flex items-end gap-1 h-36 pt-4 overflow-x-auto no-scrollbar">
                                    {userGrowth.map((g) => {
                                        const pct = (g.users / maxGrowthUsers) * 100;
                                        return (
                                            <div key={g.date} className="flex-1 flex flex-col items-center gap-1.5 min-w-[12px] group relative">
                                                <div className="w-full rounded-md bg-[var(--muted-bg)] relative h-28 flex items-end">
                                                    <div
                                                        className="w-full bg-[#193D35] rounded-md transition-all group-hover:bg-[#42665B]"
                                                        style={{ height: `${pct}%`, minHeight: g.users > 0 ? '6px' : '0' }}
                                                    />
                                                </div>
                                                <div className="absolute -top-7 px-2 py-0.5 bg-black text-white text-[9px] rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow-lg">
                                                    {g.date}: {g.users} users
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-xs text-[var(--foreground-muted)] py-10 text-center">No user registration data in this period.</p>
                            )}
                        </div>

                        {/* Quiz Activity Chart */}
                        <div className="card p-6 rounded-2xl space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Activity size={16} className="text-[#193D35]" />
                                    <h3 className="text-sm font-bold text-[var(--foreground)]">Quiz Activity Timeline</h3>
                                </div>
                                <span className="text-[10px] font-medium text-[var(--foreground-muted)]">{quizActivity.length} data points</span>
                            </div>

                            {quizActivity.length > 0 ? (
                                <div className="flex items-end gap-1 h-36 pt-4 overflow-x-auto no-scrollbar">
                                    {quizActivity.map((a) => {
                                        const pct = (a.attempts / maxActivityAttempts) * 100;
                                        return (
                                            <div key={a.date} className="flex-1 flex flex-col items-center gap-1.5 min-w-[12px] group relative">
                                                <div className="w-full rounded-md bg-[var(--muted-bg)] relative h-28 flex items-end">
                                                    <div
                                                        className="w-full bg-[#D19A45] rounded-md transition-all group-hover:bg-[#E2D0A6]"
                                                        style={{ height: `${pct}%`, minHeight: a.attempts > 0 ? '6px' : '0' }}
                                                    />
                                                </div>
                                                <div className="absolute -top-7 px-2 py-0.5 bg-black text-white text-[9px] rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow-lg">
                                                    {a.date}: {a.attempts} attempts
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-xs text-[var(--foreground-muted)] py-10 text-center">No quiz activity in this period.</p>
                            )}
                        </div>
                    </div>

                    {/* Popular Technologies Breakdown */}
                    <div className="card p-6 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
                            <div className="flex items-center gap-2">
                                <Layers size={16} className="text-[#193D35]" />
                                <h3 className="text-sm font-bold text-[var(--foreground)]">Popular Technologies by Attempts</h3>
                            </div>
                            <span className="text-xs text-[var(--foreground-muted)] font-medium">Ranked by real candidate test volume</span>
                        </div>

                        {popularTechnologies.length === 0 ? (
                            <div className="text-center py-10 text-xs text-[var(--foreground-muted)]">
                                No quiz attempts recorded yet. Candidates will populate this list as tests are taken.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {popularTechnologies.map((tech) => (
                                    <div key={tech.category} className="p-4 rounded-xl bg-[var(--muted-bg)]/40 border border-[var(--card-border)] space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-[var(--foreground)]">{tech.category}</span>
                                            <span className="badge-emerald text-[10px] font-extrabold">{tech.attempts} attempts</span>
                                        </div>
                                        <div className="flex items-center justify-between text-[11px] text-[var(--foreground-muted)]">
                                            <span>Average: <strong>{tech.averageScore}%</strong></span>
                                            <span>Pass Rate: <strong>{tech.passRate}%</strong></span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Recent Activity: 2 Columns */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Recent Attempts */}
                        <div className="card overflow-hidden rounded-2xl shadow-sm">
                            <div className="p-4 border-b border-[var(--card-border)] bg-[var(--muted-bg)]/40 flex items-center justify-between">
                                <h3 className="text-xs font-bold text-[var(--foreground)]">Recent Quiz Attempts</h3>
                            </div>
                            <div className="divide-y divide-[var(--card-border)] max-h-80 overflow-y-auto">
                                {recentAttempts.length === 0 ? (
                                    <div className="p-8 text-center text-xs text-[var(--foreground-muted)]">No quiz attempts yet.</div>
                                ) : recentAttempts.map(ra => (
                                    <div key={ra.id} className="p-3.5 flex items-center justify-between hover:bg-[var(--muted-bg)]/30 transition-colors text-xs">
                                        <div>
                                            <p className="font-bold text-[var(--foreground)]">{ra.userName}</p>
                                            <p className="text-[10px] text-[var(--foreground-muted)]">{ra.category} · Session {ra.session || 1} · {new Date(ra.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className={`font-bold ${ra.passed ? 'text-[#193D35]' : 'text-red-500'}`}>{ra.percentage}%</span>
                                            <p className="text-[10px] text-[var(--foreground-muted)]">{ra.score}/{ra.total}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Users */}
                        <div className="card overflow-hidden rounded-2xl shadow-sm">
                            <div className="p-4 border-b border-[var(--card-border)] bg-[var(--muted-bg)]/40 flex items-center justify-between">
                                <h3 className="text-xs font-bold text-[var(--foreground)]">Recent User Signups</h3>
                            </div>
                            <div className="divide-y divide-[var(--card-border)] max-h-80 overflow-y-auto">
                                {recentUsers.length === 0 ? (
                                    <div className="p-8 text-center text-xs text-[var(--foreground-muted)]">No users found.</div>
                                ) : recentUsers.map(ru => (
                                    <div key={ru.id} className="p-3.5 flex items-center justify-between hover:bg-[var(--muted-bg)]/30 transition-colors text-xs">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-lg bg-[#193D35] flex items-center justify-center text-white font-bold text-xs">
                                                {ru.name?.charAt(0)?.toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-[var(--foreground)]">{ru.name}</p>
                                                <p className="text-[10px] text-[var(--foreground-muted)]">{ru.email}</p>
                                            </div>
                                        </div>
                                        <span className={`badge text-[9px] uppercase ${String(ru.role || '').toLowerCase() === 'admin' ? 'badge-error' : 'badge-emerald'}`}>
                                            {String(ru.role || '').toLowerCase() === 'admin' ? 'admin' : 'user'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 1: QUESTIONS BANK */}
            {activeTab === 'book-quiz-generator' && (
                <AdminBookQuizGenerator
                    categories={categories}
                    onQuestionsUploaded={() => {
                        fetchQuestions();
                        fetchCategories();
                        fetchAnalytics();
                    }}
                />
            )}
            {activeTab === 'knowledge-base' && <AdminKnowledgeBase />}
            {activeTab === 'verification-reports' && <AdminVerificationReports />}
            {activeTab === 'ai-controls' && <AdminAiControls />}
            {activeTab === 'games' && <AdminGamesManagement embedded />}
            {activeTab === 'blog' && <AdminBlogManagement />}

            {activeTab === 'questions' && (
                <div className="space-y-4">
                    {/* High-Demand Technology Coverage & Quick Gap Filler */}
                    {(() => {
                        const emptyList = coverageSummary?.emptyCategories
                            || categories.filter(c => c.isEnabled !== false && Number(c.questionCount || 0) === 0);
                        const lowCoverageList = (coverageSummary?.lowCoverageCategories || []).filter(
                            c => c.hasStarterPack && c.starterPackName
                        );
                        const unusedDuplicates = coverageSummary?.unusedOrDuplicateCategories || [];
                        const combinedGapList = [
                            ...emptyList,
                            ...lowCoverageList.filter(l => !emptyList.some(e => (e.id || e.name) === (l.id || l.name))),
                            ...unusedDuplicates.filter(d =>
                                !emptyList.some(e => (e.id || e.name) === (d.id || d.name)) &&
                                !lowCoverageList.some(l => (l.id || l.name) === (d.id || d.name))
                            )
                        ];
                        const seedableTargets = [
                            ...emptyList.filter(c => c.hasStarterPack !== false && c.starterPackName),
                            ...lowCoverageList
                        ];
                        if (!combinedGapList || combinedGapList.length === 0) return null;
                        return (
                            <div className="card p-4 rounded-2xl border border-[#BBE0CE] dark:border-[#2A3832] bg-[#E5F2EC]/45 dark:bg-[#193D35]/20 space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Sparkles size={15} className="text-[#193D35] dark:text-emerald-300" />
                                            <h3 className="text-xs sm:text-sm font-display font-bold text-[#17221F] dark:text-[#F3F6F4]">
                                                {emptyList.length} Enabled Technology Track(s) Have 0 Questions
                                                {lowCoverageList.length > 0 ? ` · ${lowCoverageList.length} Low Coverage (<15 Qs)` : ''}
                                                {unusedDuplicates.length > 0 ? ` · ${unusedDuplicates.length} Unused/Duplicate` : ''}
                                            </h3>
                                        </div>
                                        <p className="text-[11px] text-[var(--foreground-muted)] mt-0.5">
                                            Populate curated 25-question verified packs, jump into AI Generator / New Question, or disable unused/duplicate empty categories.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        {seedableTargets.length > 0 && (
                                            <button
                                                type="button"
                                                disabled={isSeedingHighDemand || isDisablingEmpty}
                                                onClick={() => handleSeedHighDemand(null, true)}
                                                className="btn-primary text-xs py-2 px-3.5 shrink-0 cursor-pointer"
                                            >
                                                {isSeedingHighDemand && seedingCategoryName === 'ALL' ? (
                                                    <><RefreshCw size={13} className="animate-spin" /> Populating...</>
                                                ) : (
                                                    <><Sparkles size={13} /> Populate {seedableTargets.length} High-Demand Tracks</>
                                                )}
                                            </button>
                                        )}
                                        {unusedDuplicates.length > 0 && (
                                            <button
                                                type="button"
                                                disabled={isDisablingEmpty || isSeedingHighDemand}
                                                onClick={() => handleDisableEmptyCategories(null, true)}
                                                className="btn-secondary text-xs py-2 px-3.5 shrink-0 cursor-pointer border-amber-500/40 text-amber-800 dark:text-amber-200"
                                            >
                                                {isDisablingEmpty ? (
                                                    <><RefreshCw size={13} className="animate-spin" /> Disabling...</>
                                                ) : (
                                                    <>Disable {unusedDuplicates.length} Unused/Duplicate</>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {combinedGapList.slice(0, 26).map((c) => {
                                        const hasPack = Boolean(c.hasStarterPack && c.starterPackName);
                                        const isBusy = isSeedingHighDemand && seedingCategoryName === c.name;
                                        const qCount = Number(c.questionCount || 0);
                                        const canDisable = Boolean(
                                            (qCount === 0 || c.isDuplicateAlias) &&
                                            c.id &&
                                            !/^(mem_)?cat_|^pack_/.test(String(c.id)) &&
                                            !c.missingCategoryRecord
                                        );
                                        return (
                                            <div
                                                key={c.id || c.name}
                                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[11px]"
                                            >
                                                <span className="font-bold text-[var(--foreground)]">{c.name}</span>
                                                <span className="px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                                                    {c.isDuplicateAlias ? `Alias of ${c.coveredByAlias}` : `${qCount} Qs`}
                                                </span>
                                                {hasPack && (
                                                    <button
                                                        type="button"
                                                        disabled={isSeedingHighDemand || isDisablingEmpty}
                                                        onClick={() => handleSeedHighDemand([c.starterPackName || c.name])}
                                                        className="px-2 py-0.5 rounded-lg bg-[#193D35] hover:bg-[#2F806B] text-white font-semibold cursor-pointer"
                                                        title={`Insert ${c.starterPackCount || 25} verified ${c.name} questions`}
                                                    >
                                                        {isBusy ? '...' : `+${c.starterPackCount || 25} Pack`}
                                                    </button>
                                                )}
                                                {!c.isDuplicateAlias && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => launchAiGeneratorForTopic(c.name, 15)}
                                                            className="px-2 py-0.5 rounded-lg bg-[#E5F2EC] dark:bg-[#1F352E] text-[#193D35] dark:text-emerald-300 font-semibold hover:opacity-85 cursor-pointer"
                                                            title={`Generate ${c.name} questions with AI`}
                                                        >
                                                            AI
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => openQuestionModal(null, c.name)}
                                                            className="px-1.5 py-0.5 rounded-lg border border-[var(--card-border)] text-[var(--foreground-muted)] hover:text-[var(--foreground)] font-semibold cursor-pointer"
                                                            title={`Add manual question to ${c.name}`}
                                                        >
                                                            +1
                                                        </button>
                                                    </>
                                                )}
                                                {canDisable && (
                                                    <button
                                                        type="button"
                                                        disabled={isDisablingEmpty || isSeedingHighDemand}
                                                        onClick={() => handleDisableEmptyCategories([c.id])}
                                                        className="px-2 py-0.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-200 font-semibold cursor-pointer"
                                                        title={`Disable unused/duplicate category "${c.name}"`}
                                                    >
                                                        Disable
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })()}

                    {/* Search, Category & Session Filter Bar */}
                    <div className="card p-3.5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs border border-[var(--card-border)] bg-[var(--card-bg)]">
                        <div className="flex flex-wrap items-center gap-2.5 flex-1">
                            {/* Search Input */}
                            <div className="relative w-full sm:w-64 min-w-[200px]">
                                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Filter questions..."
                                    className="input-field pl-9 pr-7 text-xs py-2 h-9 w-full bg-[var(--page-bg)]/60 focus:bg-white transition-all"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] hover:text-black text-xs p-0.5 cursor-pointer"
                                        title="Clear search"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>

                            {/* Category Filter */}
                            <div className="w-full sm:w-56">
                                <select
                                    value={selectedCategoryFilter}
                                    onChange={(e) => {
                                        setSelectedCategoryFilter(e.target.value);
                                        setSelectedSessionFilter('all');
                                    }}
                                    className="input-field text-xs py-2 h-9 w-full bg-[var(--page-bg)]/60 focus:bg-white cursor-pointer transition-all"
                                >
                                    <option value="all">All Categories ({categories.length})</option>
                                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                </select>
                            </div>

                            {/* Delete Category Button (conditional) */}
                            {selectedCategoryFilter !== 'all' && (() => {
                                const currentCat = categories.find(c => c.name.toLowerCase() === selectedCategoryFilter.toLowerCase());
                                const countForThisCat = questions.filter(q => (q.category || '').toLowerCase() === selectedCategoryFilter.toLowerCase()).length;
                                return (
                                    <button
                                        type="button"
                                        onClick={() => openDeleteCategoryModal(currentCat || { id: selectedCategoryFilter, name: selectedCategoryFilter, questionCount: countForThisCat })}
                                        className="inline-flex items-center gap-1.5 px-3 h-9 text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800/40 rounded-xl transition-all cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
                                        title={`Delete category "${selectedCategoryFilter}"`}
                                    >
                                        <Trash2 size={13} />
                                        <span>Delete Category</span>
                                    </button>
                                );
                            })()}

                            {/* Session Filter */}
                            <div className="w-full sm:w-40">
                                <select
                                    value={selectedSessionFilter}
                                    onChange={(e) => setSelectedSessionFilter(e.target.value)}
                                    className="input-field text-xs py-2 h-9 w-full bg-[var(--page-bg)]/60 focus:bg-white cursor-pointer transition-all"
                                >
                                    <option value="all">All Sessions</option>
                                    {uniqueSessions.map(s => (
                                        <option key={s} value={String(s)}>Session {s}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Reset filters */}
                            {(searchQuery || selectedCategoryFilter !== 'all' || selectedSessionFilter !== 'all') && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setSelectedCategoryFilter('all');
                                        setSelectedSessionFilter('all');
                                    }}
                                    className="text-xs font-semibold text-[var(--foreground-muted)] hover:text-black px-2.5 py-1.5 rounded-lg hover:bg-[var(--muted-bg)] transition-colors cursor-pointer whitespace-nowrap"
                                >
                                    Reset
                                </button>
                            )}
                        </div>

                        {/* Showing count indicator */}
                        <div className="flex items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-[var(--card-border)] shrink-0 justify-between md:justify-end">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--foreground-secondary)] bg-[var(--muted-bg)] px-3 py-1.5 rounded-xl border border-[var(--card-border)] whitespace-nowrap">
                                <span className="w-2 h-2 rounded-full bg-[#193D35] shrink-0"></span>
                                Showing <span className="font-bold text-[var(--foreground)]">{filteredQuestions.length}</span> of {questions.length} questions
                            </span>
                        </div>
                    </div>

                    {/* Questions Table */}
                    <div className="card overflow-hidden rounded-2xl shadow-sm border border-[var(--card-border)]">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-[var(--card-border)] bg-[var(--muted-bg)]/75">
                                        <th className="px-5 py-3.5 text-[10px] font-bold text-[var(--foreground-secondary)] uppercase tracking-wider whitespace-nowrap min-w-[150px]">
                                            Category
                                        </th>
                                        <th className="px-4 py-3.5 text-[10px] font-bold text-[var(--foreground-secondary)] uppercase tracking-wider whitespace-nowrap text-center min-w-[90px]">
                                            Session
                                        </th>
                                        <th className="px-5 py-3.5 text-[10px] font-bold text-[var(--foreground-secondary)] uppercase tracking-wider min-w-[320px]">
                                            Question Text
                                        </th>
                                        <th className="px-5 py-3.5 text-[10px] font-bold text-[var(--foreground-secondary)] uppercase tracking-wider min-w-[240px]">
                                            Correct Option
                                        </th>
                                        <th className="px-5 py-3.5 text-[10px] font-bold text-[var(--foreground-secondary)] uppercase tracking-wider whitespace-nowrap text-right min-w-[90px]">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--card-border)]">
                                    {filteredQuestions.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-sm text-[var(--foreground-muted)]">
                                                No questions matching filter. <button onClick={() => openQuestionModal(null)} className="text-[#193D35] font-bold hover:underline cursor-pointer">Add one now</button>
                                            </td>
                                        </tr>
                                    ) : filteredQuestions.map((q) => (
                                        <tr key={q.id} className="hover:bg-[var(--muted-bg)]/35 transition-colors group">
                                            {/* Category */}
                                            <td className="px-5 py-3.5 align-middle whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#F3E5C5] text-[#193D35] border border-[#E2D0A6] shadow-2xs whitespace-nowrap">
                                                    {q.category}
                                                </span>
                                            </td>

                                            {/* Session */}
                                            <td className="px-4 py-3.5 align-middle text-center whitespace-nowrap">
                                                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F4EFE6] text-[#42665B] border border-[#DCD8CE] shadow-2xs whitespace-nowrap">
                                                    Session {q.session || 1}
                                                </span>
                                            </td>

                                            {/* Question Text */}
                                            <td className="px-5 py-3.5 align-middle">
                                                <p className="text-xs text-[var(--foreground)] font-medium leading-relaxed max-w-xl">
                                                    {q.question_text}
                                                </p>
                                                {(q.difficulty || q.topic || q.source_page) && (
                                                    <div className="flex items-center gap-1.5 flex-wrap mt-1">
                                                        {q.difficulty && (
                                                            <span className="px-1.5 py-0.5 rounded bg-[var(--background)] border border-[var(--card-border)] text-[10px] font-semibold text-[var(--foreground-muted)]">
                                                                {q.difficulty}
                                                            </span>
                                                        )}
                                                        {q.topic && (
                                                            <span className="px-1.5 py-0.5 rounded bg-[#193D35]/40 text-[10px] text-[#D19A45]">
                                                                {q.topic}
                                                            </span>
                                                        )}
                                                        {q.source_page && (
                                                            <span className="px-1.5 py-0.5 rounded bg-sky-500/10 text-[10px] text-sky-400">
                                                                p. {q.source_page}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                                {q.explanation && (
                                                    <p className="text-[11px] text-[var(--foreground-muted)] italic mt-1 flex items-start gap-1 leading-normal max-w-xl">
                                                        <span className="shrink-0">💡</span>
                                                        <span>{q.explanation}</span>
                                                    </p>
                                                )}
                                            </td>

                                            {/* Correct Option */}
                                            <td className="px-5 py-3.5 align-middle">
                                                <div className="inline-flex items-start gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-emerald-900 dark:text-emerald-200 text-xs font-medium leading-snug max-w-xs shadow-2xs">
                                                    <CheckCircle2 size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                                    <span className="break-words font-sans">{q.correct_answer}</span>
                                                </div>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-5 py-3.5 align-middle whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        onClick={() => openQuestionModal(q)}
                                                        className="p-1.5 rounded-lg text-[var(--foreground-muted)] hover:text-[#193D35] hover:bg-[#F3E5C5]/60 transition-all cursor-pointer"
                                                        title="Edit Question"
                                                    >
                                                        <Edit2 size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteQuestion(q.id)}
                                                        className="p-1.5 rounded-lg text-[var(--foreground-muted)] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                                                        title="Delete Question"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: CENTRAL PLATFORM & QUIZ SETTINGS */}
            {activeTab === 'settings' && (
                <form onSubmit={handleSaveQuizOptions} className="card p-6 rounded-2xl space-y-6 max-w-4xl">
                    <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-4">
                        <div>
                            <h2 className="text-lg font-display font-bold text-[var(--foreground)] flex items-center gap-2">
                                <Sliders size={18} className="text-[#193D35]" /> Central Settings & Quiz Rules
                            </h2>
                            <p className="text-xs text-[var(--foreground-muted)] mt-0.5">
                                Single Source of Truth: Changes saved here automatically synchronize across React Web and Flutter Android clients.
                            </p>
                        </div>
                        <button type="submit" className="btn-primary text-xs px-5 py-2 flex items-center gap-1.5">
                            <Save size={14} /> Save Platform Settings
                        </button>
                    </div>

                    {/* Section 1: Platform & Maintenance Mode */}
                    <div className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)] flex items-center gap-1.5">
                            <ShieldCheck size={14} /> Platform Configuration
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-[var(--muted-bg)]/40 border border-[var(--card-border)] space-y-1.5">
                                <label className="text-xs font-bold text-[var(--foreground)]">Application Name</label>
                                <input
                                    type="text"
                                    value={quizOptions.appName || 'HangBug'}
                                    onChange={(e) => setQuizOptions({ ...quizOptions, appName: e.target.value })}
                                    className="input-field text-xs"
                                    placeholder="HangBug"
                                />
                            </div>

                            <label className="flex items-center justify-between p-4 rounded-xl bg-[var(--muted-bg)]/40 border border-[var(--card-border)] cursor-pointer hover:border-[#193D35] transition-all">
                                <div>
                                    <span className="text-xs font-bold text-[var(--foreground)] block flex items-center gap-1.5">
                                        <Wrench size={14} className={quizOptions.maintenanceMode ? 'text-amber-600' : 'text-[var(--foreground-muted)]'} />
                                        Maintenance Mode
                                    </span>
                                    <span className="text-[11px] text-[var(--foreground-muted)]">
                                        Temporarily block non-admin users across Web and Mobile.
                                    </span>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={quizOptions.maintenanceMode || false}
                                    onChange={(e) => setQuizOptions({ ...quizOptions, maintenanceMode: e.target.checked })}
                                    className="w-4 h-4 rounded border-[var(--card-border)] text-[#193D35]"
                                />
                            </label>
                        </div>

                        {quizOptions.maintenanceMode && (
                            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5 animate-fade-in">
                                <label className="text-xs font-bold text-amber-900 dark:text-amber-300">Maintenance Notice Message</label>
                                <textarea
                                    value={quizOptions.maintenanceMessage || ''}
                                    onChange={(e) => setQuizOptions({ ...quizOptions, maintenanceMessage: e.target.value })}
                                    className="input-field text-xs min-h-[60px]"
                                    placeholder="Enter user-facing maintenance message..."
                                />
                            </div>
                        )}
                    </div>

                    {/* Section 2: Assessment Thresholds & Scoring */}
                    <div className="space-y-3 pt-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)] flex items-center gap-1.5">
                            <Award size={14} /> Passing Score & Certification
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-[var(--muted-bg)]/40 border border-[var(--card-border)] space-y-2">
                                <label className="text-xs font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <Percent size={15} className="text-[#193D35]" /> Quiz Passing Percentage
                                </label>
                                <p className="text-[11px] text-[var(--foreground-muted)]">Minimum score required to mark test attempt as passed.</p>
                                <select
                                    value={quizOptions.passingScore || 70}
                                    onChange={(e) => setQuizOptions({ ...quizOptions, passingScore: Number(e.target.value) })}
                                    className="input-field text-xs"
                                >
                                    <option value={50}>50% - Basic Pass</option>
                                    <option value={60}>60% - Moderate</option>
                                    <option value={70}>70% - Standard (Recommended)</option>
                                    <option value={75}>75% - Strict</option>
                                    <option value={80}>80% - High Standard</option>
                                    <option value={90}>90% - Expert Level</option>
                                </select>
                            </div>

                            <div className="p-4 rounded-xl bg-[var(--muted-bg)]/40 border border-[var(--card-border)] space-y-2">
                                <label className="text-xs font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <Award size={15} className="text-[#193D35]" /> Certificate Eligibility Threshold
                                </label>
                                <p className="text-[11px] text-[var(--foreground-muted)]">Minimum score to issue verified completion certificate.</p>
                                <select
                                    value={quizOptions.certificatePassingScore || quizOptions.passingScore || 70}
                                    onChange={(e) => setQuizOptions({ ...quizOptions, certificatePassingScore: Number(e.target.value) })}
                                    className="input-field text-xs"
                                >
                                    <option value={50}>50%</option>
                                    <option value={60}>60%</option>
                                    <option value={70}>70% (Standard)</option>
                                    <option value={75}>75%</option>
                                    <option value={80}>80% (Recommended)</option>
                                    <option value={85}>85%</option>
                                    <option value={90}>90%</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Timer & Feature Flags */}
                    <div className="space-y-3 pt-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)] flex items-center gap-1.5">
                            <Sliders size={14} /> Features & Controls
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <label className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--muted-bg)]/30 border border-[var(--card-border)] cursor-pointer hover:border-[#193D35] transition-all">
                                <div>
                                    <span className="text-xs font-bold text-[var(--foreground)] block">Enable Certificates</span>
                                    <span className="text-[11px] text-[var(--foreground-muted)]">Issue verified certificates.</span>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={quizOptions.certificateEnabled !== false}
                                    onChange={(e) => setQuizOptions({ ...quizOptions, certificateEnabled: e.target.checked })}
                                    className="w-4 h-4 rounded border-[var(--card-border)] text-[#193D35]"
                                />
                            </label>

                            <label className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--muted-bg)]/30 border border-[var(--card-border)] cursor-pointer hover:border-[#193D35] transition-all">
                                <div>
                                    <span className="text-xs font-bold text-[var(--foreground)] block">Leaderboard</span>
                                    <span className="text-[11px] text-[var(--foreground-muted)]">Show candidate rankings.</span>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={quizOptions.leaderboardEnabled !== false}
                                    onChange={(e) => setQuizOptions({ ...quizOptions, leaderboardEnabled: e.target.checked })}
                                    className="w-4 h-4 rounded border-[var(--card-border)] text-[#193D35]"
                                />
                            </label>

                            <label className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--muted-bg)]/30 border border-[var(--card-border)] cursor-pointer hover:border-[#193D35] transition-all">
                                <div>
                                    <span className="text-xs font-bold text-[var(--foreground)] block">Advertisements</span>
                                    <span className="text-[11px] text-[var(--foreground-muted)]">Toggle Monetag In-Page Push &amp; in-app ad placements.</span>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={quizOptions.adsEnabled !== false}
                                    onChange={(e) => setQuizOptions({ ...quizOptions, adsEnabled: e.target.checked })}
                                    className="w-4 h-4 rounded border-[var(--card-border)] text-[#193D35]"
                                />
                            </label>
                        </div>
                    </div>

                    {/* Section 4: Quiz Session Rules */}
                    <div className="space-y-3 pt-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)] flex items-center gap-1.5">
                            <BookOpen size={14} /> Question & Choice Shuffling
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-[var(--muted-bg)]/40 border border-[var(--card-border)] space-y-2">
                                <label className="text-xs font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <BookOpen size={15} className="text-[#193D35]" /> Questions Per Quiz Session
                                </label>
                                <p className="text-[11px] text-[var(--foreground-muted)]">Number of questions drawn into each test run.</p>
                                <select
                                    value={quizOptions.maxQuestions}
                                    onChange={(e) => setQuizOptions({ ...quizOptions, maxQuestions: Number(e.target.value) })}
                                    className="input-field text-xs"
                                >
                                    <option value={5}>5 Questions (Short Quiz)</option>
                                    <option value={10}>10 Questions (Standard)</option>
                                    <option value={15}>15 Questions (Detailed)</option>
                                    <option value={20}>20 Questions (Full Test)</option>
                                    <option value={999}>Unlimited (All Category Questions)</option>
                                </select>
                            </div>

                            <div className="p-4 rounded-xl bg-[var(--muted-bg)]/40 border border-[var(--card-border)] space-y-3">
                                <span className="text-xs font-bold text-[var(--foreground)] flex items-center gap-2">
                                    <Shuffle size={15} className="text-[#193D35]" /> Shuffling Options
                                </span>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground)] cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={quizOptions.randomizeQuestions}
                                            onChange={(e) => setQuizOptions({ ...quizOptions, randomizeQuestions: e.target.checked })}
                                            className="rounded border-[var(--card-border)] text-[#193D35] focus:ring-[#193D35]"
                                        />
                                        Randomize Question Order
                                    </label>
                                    <label className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground)] cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={quizOptions.shuffleOptions}
                                            onChange={(e) => setQuizOptions({ ...quizOptions, shuffleOptions: e.target.checked })}
                                            className="rounded border-[var(--card-border)] text-[#193D35] focus:ring-[#193D35]"
                                        />
                                        Shuffle Answer Choice Positions
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-3 border-t border-[var(--card-border)]">
                        <button type="submit" className="btn-primary text-xs px-6 py-2.5 flex items-center gap-2">
                            <Save size={15} /> Save Platform Settings to MongoDB
                        </button>
                    </div>
                </form>
            )}

            {/* TAB 3: AI GENERATOR */}
            {activeTab === 'ai' && (
                <div className="card p-6 rounded-2xl space-y-6 max-w-3xl">
                    <div className="flex items-center gap-3 pb-4 border-b border-[var(--card-border)]">
                        <div className="w-10 h-10 rounded-xl bg-[#193D35] flex items-center justify-center text-white">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-display font-bold text-[var(--foreground)]">
                                AI Quiz Generator
                            </h2>
                            <p className="text-xs text-[var(--foreground-muted)]">
                                Automatically construct high-quality multiple choice questions using the configured server AI engine.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleGenerateAiQuestions} className="space-y-4">
                        {(() => {
                            const gapTracks = (coverageSummary?.emptyCategories || categories.filter(c => c.isEnabled !== false && Number(c.questionCount || 0) === 0))
                                .slice(0, 16);
                            const lowTracks = (coverageSummary?.lowCoverageCategories || categories.filter(c => c.isEnabled !== false && Number(c.questionCount || 0) > 0 && Number(c.questionCount || 0) < 15))
                                .slice(0, 6);
                            const quickTracks = [...gapTracks, ...lowTracks];
                            if (quickTracks.length === 0) return null;
                            return (
                                <div className="p-3.5 rounded-xl bg-[#E5F2EC]/55 dark:bg-[#193D35]/20 border border-[#BBE0CE] dark:border-[#2A3832] space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#193D35] dark:text-emerald-300">
                                            High-Demand Tracks Needing Questions
                                        </span>
                                        <span className="text-[10px] text-[var(--foreground-muted)]">Click a track to auto-fill</span>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {quickTracks.map((t) => {
                                            const selected = aiTopic.trim().toLowerCase() === String(t.name || '').trim().toLowerCase();
                                            return (
                                                <button
                                                    key={t.id || t.name}
                                                    type="button"
                                                    onClick={() => {
                                                        setAiTopic(t.name);
                                                        if (aiCount < 15) setAiCount(15);
                                                    }}
                                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                                                        selected
                                                            ? 'bg-[#193D35] text-white border-[#193D35]'
                                                            : 'bg-[var(--card-bg)] text-[var(--foreground)] border-[var(--card-border)] hover:border-[#2F806B]'
                                                    }`}
                                                >
                                                    {t.name} ({t.questionCount || 0})
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })()}

                        <div className="space-y-1.5">
                            <label className="input-label">Target Category / Topic</label>
                            <input
                                type="text"
                                value={aiTopic}
                                onChange={(e) => setAiTopic(e.target.value)}
                                placeholder="e.g. TypeScript, Next.js, Docker, SQL, Laravel, Flutter..."
                                className="input-field text-xs py-2.5"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="space-y-1.5">
                                <label className="input-label">Session Number</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={aiSession}
                                    onChange={(e) => setAiSession(e.target.value)}
                                    className="input-field text-xs py-2.5"
                                    placeholder="1"
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="input-label">Number of Questions</label>
                                <select
                                    value={aiCount}
                                    onChange={(e) => setAiCount(Number(e.target.value))}
                                    className="input-field text-xs py-2.5"
                                >
                                    <option value={3}>3 Questions</option>
                                    <option value={5}>5 Questions</option>
                                    <option value={10}>10 Questions</option>
                                    <option value={15}>15 Questions (SEO Recommended)</option>
                                    <option value={20}>20 Questions (Full Track)</option>
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="input-label">Difficulty</label>
                                <select
                                    value={aiDifficulty}
                                    onChange={(e) => setAiDifficulty(e.target.value)}
                                    className="input-field text-xs py-2.5"
                                >
                                    <option value="mixed">Mixed (Beginner to Expert)</option>
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="expert">Expert</option>
                                </select>
                            </div>
                        </div>

                        <div className="p-4 rounded-xl bg-[var(--muted-bg)]/50 border border-[var(--card-border)] text-xs space-y-1 text-[var(--foreground-muted)]">
                            <p className="font-semibold text-[var(--foreground)] flex items-center gap-1">
                                <Bot size={14} className="text-black" /> How it works:
                            </p>
                            <p>The AI creates relevant multiple choice questions with 4 distinct options and auto-saves them into your question bank under <strong className="text-[var(--foreground)]">{aiTopic || 'selected topic'}</strong>.</p>
                        </div>

                        <button
                            type="submit"
                            disabled={isGeneratingAi}
                            className="btn-primary w-full justify-center text-xs py-3"
                        >
                            {isGeneratingAi ? (
                                <span className="flex items-center gap-2">
                                    <RefreshCw size={15} className="animate-spin" /> Generating Questions with AI...
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <Sparkles size={15} /> Generate & Save Questions
                                </span>
                            )}
                        </button>
                    </form>
                </div>
            )}

            {/* TAB 4: CATEGORIES */}
            {activeTab === 'categories' && (
                <div className="card p-6 rounded-2xl space-y-6 max-w-2xl">
                    <div className="flex items-center justify-between pb-4 border-b border-[var(--card-border)]">
                        <div>
                            <h2 className="text-lg font-display font-bold text-[var(--foreground)]">Category Management</h2>
                            <p className="text-xs text-[var(--foreground-muted)]">Add, rename, enable/disable, or populate high-demand quiz topics.</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => { fetchCategories(); fetchQuestionCoverage(); }}
                            title="Refresh Categories from DB"
                            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
                        >
                            <RefreshCw size={13} /> Sync DB
                        </button>
                    </div>

                    {(() => {
                        const emptyList = coverageSummary?.emptyCategories || categories.filter(c => c.isEnabled !== false && Number(c.questionCount || 0) === 0);
                        const lowCoverageCount = (coverageSummary?.lowCoverageCategories || []).filter(c => c.hasStarterPack && c.starterPackName).length;
                        const seedableCount = emptyList.filter(c => c.hasStarterPack !== false && c.starterPackName).length + lowCoverageCount;
                        const unusedCount = (coverageSummary?.unusedOrDuplicateCategories || []).length;
                        if (emptyList.length === 0 && lowCoverageCount === 0 && unusedCount === 0) return null;
                        return (
                            <div className="p-3.5 rounded-xl bg-[#E5F2EC]/50 dark:bg-[#193D35]/20 border border-[#BBE0CE] dark:border-[#2A3832] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="text-xs">
                                    <p className="font-bold text-[#17221F] dark:text-[#F3F6F4]">
                                        {emptyList.length} empty enabled track(s){lowCoverageCount > 0 ? ` · ${lowCoverageCount} low (<15 Qs)` : ''}{unusedCount > 0 ? ` · ${unusedCount} unused/duplicate` : ''}
                                    </p>
                                    <p className="text-[11px] text-[var(--foreground-muted)]">
                                        Populate starter packs for high-demand stacks or disable unused/duplicate categories.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2 shrink-0">
                                    {seedableCount > 0 && (
                                        <button
                                            type="button"
                                            disabled={isSeedingHighDemand || isDisablingEmpty}
                                            onClick={() => handleSeedHighDemand(null, true)}
                                            className="btn-primary text-[11px] py-1.5 px-3 cursor-pointer"
                                        >
                                            <Sparkles size={12} /> {isSeedingHighDemand ? 'Populating...' : `Seed ${seedableCount} Packs`}
                                        </button>
                                    )}
                                    {unusedCount > 0 && (
                                        <button
                                            type="button"
                                            disabled={isDisablingEmpty || isSeedingHighDemand}
                                            onClick={() => handleDisableEmptyCategories(null, true)}
                                            className="btn-secondary text-[11px] py-1.5 px-3 cursor-pointer border-amber-500/40 text-amber-800 dark:text-amber-200"
                                        >
                                            {isDisablingEmpty ? 'Disabling...' : `Disable ${unusedCount} Unused`}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })()}

                    <form onSubmit={handleAddOrUpdateCategory} className="flex gap-3">
                        <input
                            type="text"
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            placeholder="New category name (e.g. React.js, Go, Rust)..."
                            className="input-field flex-1 text-xs py-2.5"
                            required
                        />
                        <button type="submit" className="btn-primary shrink-0 text-xs px-5 py-2.5">
                            {editingCategoryId ? <><Save size={14} /> Update</> : <><Plus size={14} /> Add Category</>}
                        </button>
                    </form>

                    {/* Category Search Filter */}
                    <div className="relative">
                        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)]" />
                        <input
                            type="text"
                            value={categorySearchQuery}
                            onChange={(e) => setCategorySearchQuery(e.target.value)}
                            placeholder="Search categories..."
                            className="input-field pl-9 text-xs py-2 w-full"
                        />
                    </div>

                    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                        {(() => {
                            const filteredCats = categories.filter(c => 
                                (c.name || '').toLowerCase().includes(categorySearchQuery.toLowerCase())
                            );
                            if (filteredCats.length === 0) {
                                return (
                                    <div className="text-center py-10 text-xs text-[var(--foreground-muted)] space-y-2 border border-dashed border-[var(--card-border)] rounded-xl">
                                        <FolderOpen size={32} className="mx-auto text-[var(--foreground-muted)]/40" />
                                        <p className="font-bold text-[var(--foreground)] text-sm">
                                            {categorySearchQuery ? "No matching categories" : "No categories found"}
                                        </p>
                                        <p className="text-[11px]">
                                            {categorySearchQuery ? "Try a different search query." : "Add a category using the field above or click 'Sync DB'."}
                                        </p>
                                    </div>
                                );
                            }
                            return filteredCats.map(cat => {
                                const isEnabled = cat.isEnabled !== false;
                                return (
                                    <div key={cat.id} className="flex items-center justify-between p-3.5 card rounded-xl hover:bg-[var(--muted-bg)] transition-colors gap-3">
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 flex-1 min-w-0">
                                            <span className="text-xs font-bold text-[var(--foreground)] truncate">{cat.name}</span>
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                                                    isEnabled
                                                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/40'
                                                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-300 dark:border-zinc-700'
                                                }`}>
                                                    {isEnabled ? '● Active' : '○ Disabled'}
                                                </span>
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[var(--foreground-muted)] border border-[var(--card-border)] flex items-center gap-1">
                                                    <BookOpen size={10} /> {cat.questionCount !== undefined ? `${cat.questionCount} Questions` : '0 Questions'}
                                                </span>
                                                {Array.isArray(cat.sessions) && cat.sessions.length > 0 && (
                                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/40 flex items-center gap-1">
                                                        <Layers size={10} /> {cat.sessions.length === 1 ? `Session ${cat.sessions[0]}` : `Sessions: ${cat.sessions.join(', ')}`}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleCategory(cat)}
                                                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                                                    isEnabled
                                                        ? 'text-emerald-600 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                                                        : 'text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                                                }`}
                                                title={isEnabled ? `Disable "${cat.name}"` : `Enable "${cat.name}"`}
                                            >
                                                {isEnabled ? <Eye size={14} /> : <EyeOff size={14} />}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => { setEditingCategoryId(cat.id); setNewCategory(cat.name); }}
                                                className="p-1.5 rounded-lg text-[var(--foreground-muted)] hover:text-black hover:bg-[var(--muted-bg)] transition-all cursor-pointer"
                                                title={`Edit ${cat.name}`}
                                            >
                                                <Edit2 size={14} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openDeleteCategoryModal(cat)}
                                                className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer flex items-center gap-1"
                                                title={`Delete category "${cat.name}"`}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            });
                        })()}
                    </div>
                </div>
            )}

            {/* TAB 5: USERS DIRECTORY */}
            {activeTab === 'users' && (
                <div className="card overflow-hidden rounded-2xl shadow-sm">
                    <div className="p-4 border-b border-[var(--card-border)] bg-[var(--muted-bg)]/40 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-[var(--foreground)]">Registered Users ({allUsers.length})</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-[var(--card-border)] bg-[var(--muted-bg)]/60">
                                    {['User Name', 'Email', 'Role', 'Joined Date', 'Actions'].map(h => (
                                        <th key={h} className="px-6 py-3.5 text-[10px] font-bold text-[var(--foreground-muted)] uppercase tracking-widest">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--card-border)]">
                                {allUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-xs text-[var(--foreground-muted)]">No users loaded.</td>
                                    </tr>
                                ) : allUsers.map((u) => {
                                    const isUserAdmin = String(u.role || '').trim().toLowerCase() === 'admin';
                                    const displayRole = isUserAdmin ? 'admin' : 'user';
                                    const currentAdminId = user?.id || user?._id;
                                    const isSelf = currentAdminId && String(currentAdminId) === String(u.id);

                                    return (
                                        <tr key={u.id} className="hover:bg-[var(--muted-bg)]/30 transition-colors">
                                            <td className="px-6 py-3.5 text-xs font-bold text-[var(--foreground)]">{u.name || 'User'}</td>
                                            <td className="px-6 py-3.5 text-xs text-[var(--foreground-muted)] font-mono">{u.email}</td>
                                            <td className="px-6 py-3.5">
                                                <span className={`badge text-[10px] uppercase font-semibold tracking-wider ${isUserAdmin ? 'badge-error' : 'badge-emerald'}`}>
                                                    {displayRole}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5 text-xs text-[var(--foreground-muted)]">
                                                {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        onClick={() => handleToggleUserRole(u)}
                                                        disabled={isSelf && isUserAdmin}
                                                        className={`p-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all ${
                                                            isSelf && isUserAdmin
                                                                ? 'opacity-40 cursor-not-allowed text-[var(--foreground-muted)]'
                                                                : 'text-[var(--foreground-muted)] hover:text-[#193D35] hover:bg-[var(--muted-bg)] cursor-pointer'
                                                        }`}
                                                        title={isSelf && isUserAdmin ? 'You cannot demote your own administrator account' : `Change role to ${isUserAdmin ? 'user' : 'admin'}`}
                                                    >
                                                        <Shield size={13} /> {isUserAdmin ? 'Demote' : 'Promote'}
                                                    </button>
                                                    {!isUserAdmin && !isSelf && (
                                                        <button
                                                            onClick={() => handleDeleteUser(u.id)}
                                                            className="p-1.5 rounded-lg text-[var(--foreground-muted)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all cursor-pointer"
                                                            title="Delete user from database"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* MODAL: ADD / EDIT QUESTION */}
            {isFormOpen && typeof document !== 'undefined' && createPortal(
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                    onClick={(e) => { if (e.target === e.currentTarget) setIsFormOpen(false); }}
                >
                    <div className="card rounded-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col shadow-2xl animate-scale-in">
                        <div className="flex items-center justify-between p-5 border-b border-[var(--card-border)] shrink-0">
                            <h2 className="text-base font-display font-bold text-[var(--foreground)]">
                                {editingQuestionId ? 'Edit Question' : 'Add New Question'}
                            </h2>
                            <button onClick={() => setIsFormOpen(false)} className="p-2 rounded-lg text-[var(--foreground-muted)] hover:bg-[var(--muted-bg)]">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitQuestion} className="p-6 overflow-y-auto space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="input-label">Category</label>
                                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field text-xs py-2">
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.name}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="input-label">Session No</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={session}
                                        onChange={(e) => setSession(e.target.value)}
                                        className="input-field text-xs py-2 font-mono font-bold"
                                        placeholder="1"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="input-label">Question Text</label>
                                <textarea
                                    value={questionText}
                                    onChange={(e) => setQuestionText(e.target.value)}
                                    className="input-field text-xs min-h-[70px] resize-none"
                                    placeholder="Enter question prompt..."
                                    required
                                />
                            </div>

                            {/* Dynamic Options List */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="input-label">Answer Options (Select radio for Correct Answer)</label>
                                    <button
                                        type="button"
                                        onClick={handleAddOption}
                                        className="text-[11px] font-bold text-black hover:text-black flex items-center gap-1"
                                    >
                                        <Plus size={13} /> Add Option
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    {options.map((opt, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <input
                                                type="radio"
                                                name="correctAnswerSelect"
                                                checked={correctAnswer === opt && opt.trim() !== ''}
                                                onChange={() => setCorrectAnswer(opt)}
                                                className="w-4 h-4 text-black focus:ring-[black] cursor-pointer"
                                                title="Mark as correct answer"
                                            />
                                            <input
                                                type="text"
                                                value={opt}
                                                onChange={(e) => handleOptionChange(idx, e.target.value)}
                                                placeholder={`Option ${String.fromCharCode(65 + idx)}...`}
                                                className="input-field text-xs py-2 flex-1"
                                                required
                                            />
                                            {options.length > 2 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveOption(idx)}
                                                    className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="input-label">Answer Explanation / Hint (Optional)</label>
                                <input
                                    type="text"
                                    value={explanation}
                                    onChange={(e) => setExplanation(e.target.value)}
                                    placeholder="Provide educational context for candidates..."
                                    className="input-field text-xs py-2"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <button type="button" onClick={() => setIsFormOpen(false)} className="btn-secondary text-xs px-4">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary text-xs px-5">
                                    <Save size={14} /> {editingQuestionId ? 'Update' : 'Create'} Question
                                </button>
                            </div>
                        </form>
                    </div>
                </div>,
                document.body
            )}

            {/* MODAL: IMPORT CSV */}
            {isImportModalOpen && typeof document !== 'undefined' && createPortal(
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                    onClick={(e) => { if (e.target === e.currentTarget) { setIsImportModalOpen(false); setImportFile(null); } }}
                >
                    <div className="card rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-in">
                        <div className="flex items-center justify-between p-5 border-b border-[var(--card-border)]">
                            <h2 className="text-base font-display font-bold text-[var(--foreground)]">Import Questions</h2>
                            <button onClick={() => { setIsImportModalOpen(false); setImportFile(null); }} className="p-1.5 rounded-lg text-[var(--foreground-muted)] hover:bg-[var(--muted-bg)]">
                                <X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleImportQuestions} className="p-6 space-y-4">
                            <div className="p-3.5 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] text-xs text-[var(--foreground-muted)] space-y-2">
                                <p>Upload a CSV, XLSX, or DOCX document containing question columns.</p>
                                <button type="button" onClick={downloadTemplate} className="text-xs font-bold text-black hover:underline flex items-center gap-1">
                                    <Download size={12} /> Download Sample Template
                                </button>
                            </div>
                            <input
                                type="file"
                                accept=".csv,.xlsx,.xls,.docx,.doc"
                                onChange={(e) => setImportFile(e.target.files[0])}
                                className="input-field text-xs file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-100 file:text-black"
                            />
                            <div className="flex gap-3">
                                <button type="button" onClick={() => { setIsImportModalOpen(false); setImportFile(null); }} className="btn-secondary flex-1 justify-center text-xs">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isImporting || !importFile} className="btn-primary flex-1 justify-center text-xs">
                                    {isImporting ? <RefreshCw size={14} className="animate-spin" /> : <Upload size={14} />} Import
                                </button>
                            </div>
                        </form>
                    </div>
                </div>,
                document.body
            )}

            {/* MODAL: DELETE CATEGORY CONFIRMATION */}
            {categoryToDelete && typeof document !== 'undefined' && createPortal(
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
                    onClick={(e) => { if (e.target === e.currentTarget && !isDeletingCategory) setCategoryToDelete(null); }}
                >
                    <div className="card p-6 sm:p-7 rounded-3xl max-w-md w-full shadow-2xl space-y-5 animate-scale-in border border-[var(--card-border)] bg-[var(--card-bg)]">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                                <Trash2 size={24} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-display font-bold text-[var(--foreground)]">
                                    Delete Category
                                </h3>
                                <p className="text-xs text-[var(--foreground-muted)] mt-1">
                                    Are you sure you want to delete <span className="font-bold text-[var(--foreground)]">"{categoryToDelete.name}"</span>?
                                </p>
                            </div>
                            <button
                                type="button"
                                disabled={isDeletingCategory}
                                onClick={() => setCategoryToDelete(null)}
                                className="p-1.5 rounded-lg text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--muted-bg)] cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Questions count info / Warning */}
                        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200 space-y-2">
                            <div className="flex items-center gap-2 font-bold">
                                <AlertCircle size={15} className="shrink-0 text-amber-600 dark:text-amber-400" />
                                <span>{categoryToDelete.questionCount || 0} Question(s) Associated</span>
                            </div>
                            <p className="text-[11px] leading-relaxed opacity-90">
                                {(categoryToDelete.questionCount || 0) > 0 
                                    ? "This category has active questions in the database. You can choose whether to permanently delete these questions as well."
                                    : "This category currently has no associated questions."}
                            </p>
                        </div>

                        {(categoryToDelete.questionCount || 0) > 0 && (
                            <label className="flex items-start gap-3 p-3 rounded-xl border border-[var(--card-border)] hover:bg-[var(--muted-bg)]/40 cursor-pointer transition-colors">
                                <input
                                    type="checkbox"
                                    checked={deleteAssociatedQuestions}
                                    onChange={(e) => setDeleteAssociatedQuestions(e.target.checked)}
                                    className="mt-0.5 rounded text-red-600 focus:ring-red-500 cursor-pointer"
                                />
                                <div className="text-xs">
                                    <span className="font-bold text-[var(--foreground)]">Delete all associated questions</span>
                                    <p className="text-[11px] text-[var(--foreground-muted)] mt-0.5">
                                        Permanently removes all {categoryToDelete.questionCount} question(s) in this topic from the question bank.
                                    </p>
                                </div>
                            </label>
                        )}

                        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--card-border)]">
                            <button
                                type="button"
                                disabled={isDeletingCategory}
                                onClick={() => setCategoryToDelete(null)}
                                className="btn-secondary text-xs py-2 px-4 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={isDeletingCategory}
                                onClick={confirmDeleteCategory}
                                className="btn-primary bg-red-600 hover:bg-red-700 text-white text-xs py-2 px-4 flex items-center gap-2 border-red-600 shadow-md shadow-red-600/20 cursor-pointer"
                            >
                                {isDeletingCategory ? (
                                    <>
                                        <RefreshCw size={13} className="animate-spin" /> Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={13} /> Confirm Delete
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default AdminDashboard;
