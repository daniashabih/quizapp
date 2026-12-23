import { useEffect, useRef, lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import './styles/custom-toast.css';
import './styles/global-dialog.css';
import { HangbugToastViewport } from "./components/CustomToast";
import AdSenseRouteGate from "./components/AdSenseRouteGate";
import MonetagRouteGate from "./components/MonetagRouteGate";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { DialogProvider } from "./context/DialogContext";
import { SettingsProvider, useSettings } from "./context/SettingsContext";
import MaintenanceScreen from "./components/MaintenanceScreen";
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import {
    trackPageView,
    trackOrganicLandingPage,
    trackUserEngagement,
    ensureSingleGoogleTag
} from "./utils/analytics";

// Critical landing route eager-loaded for optimal LCP; secondary routes code-split via React.lazy
import Landing from "./pages/Landing";

// Auth Pages (Lazy)
const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const Signup = lazy(() => import("./pages/auth/Signup"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));

// Public Pages (Lazy)
const Technologies = lazy(() => import("./pages/quiz/Technologies"));
const TechnologyDetail = lazy(() => import("./pages/quiz/TechnologyDetail"));
const GamesHub = lazy(() => import("./pages/games/GamesHub"));
const GamePlayer = lazy(() => import("./pages/games/GamePlayer"));
const BlogList = lazy(() => import("./pages/blog/BlogList"));
const BlogDetail = lazy(() => import("./pages/blog/BlogDetail"));
const QuestionsHub = lazy(() => import("./pages/questions/QuestionsHub"));
const QuestionDetail = lazy(() => import("./pages/questions/QuestionDetail"));
const Quiz = lazy(() => import("./pages/quiz/Quiz"));
const Result = lazy(() => import("./pages/quiz/Result"));
const PrivacyPolicy = lazy(() => import("./pages/legal/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/legal/TermsOfService"));
const AboutUs = lazy(() => import("./pages/legal/AboutUs"));
const EditorialGuidelines = lazy(() => import("./pages/legal/EditorialGuidelines"));
const ContactUs = lazy(() => import("./pages/legal/ContactUs"));
const DeleteAccount = lazy(() => import("./pages/legal/DeleteAccount"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Dashboard (Lazy)
const DashboardLayout = lazy(() => import("./layouts/DashboardLayout"));
const UserDashboard = lazy(() => import("./pages/dashboard/UserDashboard"));
const Certificates = lazy(() => import("./pages/certificates/Certificates"));
const CertificateView = lazy(() => import("./pages/certificates/CertificateView"));
const Leaderboard = lazy(() => import("./pages/leaderboard/Leaderboard"));
const Profile = lazy(() => import("./pages/profile/Profile"));
const Settings = lazy(() => import("./pages/settings/Settings"));

// Admin (Lazy)
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminKnowledgeBase = lazy(() => import("./pages/admin/components/AdminKnowledgeBase"));
const AdminVerificationReports = lazy(() => import("./pages/admin/components/AdminVerificationReports"));
const AdminAiControls = lazy(() => import("./pages/admin/components/AdminAiControls"));
const AdminBookQuizGenerator = lazy(() => import("./pages/admin/components/AdminBookQuizGenerator"));

// SEO Dashboard (Lazy)
const SeoDashboard = lazy(() => import("./pages/seo/SeoDashboard"));

function RouteFallback() {
    return (
        <div className="min-h-screen bg-[var(--page-bg)] flex items-center justify-center p-6" role="status" aria-live="polite">
            <div className="w-8 h-8 border-2 border-[#193D35]/20 dark:border-emerald-400/20 border-t-[#193D35] dark:border-t-emerald-400 rounded-full animate-spin" />
        </div>
    );
}

function AppRoutes() {
    const { user } = useAuth();
    const { settings, refreshSettings } = useSettings();
    const location = useLocation();
    const hasTrackedLandingRef = useRef(false);

    // Ensure single Google Tag and record initial organic landing page attribution once per mount
    useEffect(() => {
        ensureSingleGoogleTag();
        if (!hasTrackedLandingRef.current) {
            hasTrackedLandingRef.current = true;
            trackOrganicLandingPage(location.pathname + location.search);
        }
    }, [location.pathname, location.search]);

    // Track SPA route changes in Google Analytics 4
    useEffect(() => {
        trackPageView(location.pathname + location.search);
    }, [location.pathname, location.search]);

    // Track user engagement (scroll depth & engaged session time) per route
    useEffect(() => {
        const routePath = location.pathname;
        let maxScrollPct = 0;
        let tracked50 = false;
        let tracked90 = false;

        const handleScroll = () => {
            const docEl = document.documentElement;
            const scrollTop = window.scrollY || docEl.scrollTop || 0;
            const scrollHeight = (docEl.scrollHeight || 0) - (window.innerHeight || 0);
            if (scrollHeight <= 0) return;

            const pct = Math.min(100, Math.round((scrollTop / scrollHeight) * 100));
            if (pct > maxScrollPct) maxScrollPct = pct;

            if (pct >= 50 && !tracked50) {
                tracked50 = true;
                trackUserEngagement({
                    engagementType: 'scroll_depth',
                    pagePath: routePath,
                    scrollDepthPercent: 50
                });
            }
            if (pct >= 90 && !tracked90) {
                tracked90 = true;
                trackUserEngagement({
                    engagementType: 'scroll_depth',
                    pagePath: routePath,
                    scrollDepthPercent: 90
                });
            }
        };

        // 30-second engaged session milestone
        const engagedTimer = setTimeout(() => {
            if (document.visibilityState !== 'hidden') {
                trackUserEngagement({
                    engagementType: 'engaged_session',
                    pagePath: routePath,
                    engagementTimeSeconds: 30,
                    scrollDepthPercent: maxScrollPct
                });
            }
        }, 30000);

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            clearTimeout(engagedTimer);
            window.removeEventListener('scroll', handleScroll);
        };
    }, [location.pathname]);

    // If maintenance mode is active, show MaintenanceScreen to non-admin users
    // (allow /login so admins can sign in and manage settings)
    const isAdmin = String(user?.role || '').toLowerCase() === 'admin';
    const isLoginRoute = location.pathname === '/login';

    if (settings?.maintenanceMode && !isAdmin && !isLoginRoute) {
        return <MaintenanceScreen message={settings?.maintenanceMessage} onRefresh={refreshSettings} />;
    }

    return (
        <ErrorBoundary resetKey={location.pathname}>
            <Suspense fallback={<RouteFallback />}>
                <AdSenseRouteGate />
                <MonetagRouteGate />
                <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Landing />} />
                <Route path="/technologies" element={<Technologies />} />
                <Route path="/technologies/level" element={<Navigate to="/technologies" replace />} />
                <Route path="/technologies/:slug" element={<TechnologyDetail />} />
                <Route path="/games" element={<GamesHub />} />
                <Route path="/games/coding-memory-match" element={<Navigate to="/games/memory-match" replace />} />
                <Route path="/games/:slug" element={<GamePlayer />} />
                <Route path="/blog" element={<BlogList />} />
                <Route path="/blog/:slug" element={<BlogDetail />} />
                <Route path="/questions" element={<QuestionsHub />} />
                <Route path="/questions/:slug" element={<QuestionDetail />} />
                <Route path="/resources" element={<Navigate to="/blog" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="/certificate/view" element={<CertificateView />} />
                <Route path="/leaderboard" element={<Leaderboard mode="top5" />} />
                <Route path="/leaderboard/full" element={<Leaderboard mode="full" />} />
                <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/about" element={<AboutUs />} />
                <Route path="/editorial-guidelines" element={<EditorialGuidelines />} />
                <Route path="/contact" element={<ContactUs />} />
                <Route path="/delete-account" element={<DeleteAccount />} />
                <Route path="/account-deletion" element={<Navigate to="/delete-account" replace />} />
                <Route path="/data-deletion" element={<Navigate to="/delete-account" replace />} />
                <Route path="/seo" element={<Navigate to="/dashboard/seo" replace />} />
                <Route path="/admin/seo" element={<Navigate to="/dashboard/seo" replace />} />
                <Route path="/certificates" element={<Navigate to="/dashboard/certificates" replace />} />
                <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
                <Route path="/settings" element={<Navigate to="/dashboard/settings" replace />} />
                <Route path="/quizzes" element={<Navigate to="/technologies" replace />} />
                <Route path="/quiz" element={<Navigate to="/technologies" replace />} />

                {/* Protected Quiz Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/quiz/start" element={<Quiz />} />
                    <Route path="/quiz/result" element={<Result />} />
                </Route>

                {/* Protected Admin Routes */}
                <Route path="/admin" element={<ProtectedRoute adminOnly><DashboardLayout /></ProtectedRoute>}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="book-quiz-generator" element={<AdminBookQuizGenerator standalone />} />
                    <Route path="knowledge-base" element={<AdminKnowledgeBase standalone />} />
                    <Route path="verification-reports" element={<AdminVerificationReports standalone />} />
                    <Route path="ai-controls" element={<AdminAiControls standalone />} />
                </Route>

                {/* Protected Dedicated SEO & Growth Studio */}
                <Route path="/dashboard/seo" element={<ProtectedRoute adminOnly><SeoDashboard /></ProtectedRoute>} />
                <Route path="/dashboard/seo/:section" element={<ProtectedRoute adminOnly><SeoDashboard /></ProtectedRoute>} />

                {/* Protected Dashboard Routes */}
                <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                    <Route index element={<UserDashboard />} />
                    <Route path="technologies" element={<Technologies />} />
                    <Route path="technologies/level" element={<Navigate to="/dashboard/technologies" replace />} />
                    <Route path="quizzes" element={<Technologies />} />
                    <Route path="certificates" element={<Certificates />} />
                    <Route path="games" element={<Navigate to="/games" replace />} />
                    <Route path="leaderboard" element={<Leaderboard mode="top5" />} />
                    <Route path="leaderboard/full" element={<Leaderboard mode="full" />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="settings" element={<Settings />} />
                    <Route path="admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
                </Route>

                {/* Fallback for unknown routes */}
                <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
        </ErrorBoundary>
    );
}

function AppContent() {
    return (
        <DialogProvider>
            <AuthProvider>
                <SettingsProvider>
                    <AppRoutes />
                    <HangbugToastViewport />
                </SettingsProvider>
            </AuthProvider>
        </DialogProvider>
    );
}

function App() {
    return (
        <ThemeProvider>
            <ErrorBoundary>
                <AppContent />
            </ErrorBoundary>
        </ThemeProvider>
    );
}

export default App;
