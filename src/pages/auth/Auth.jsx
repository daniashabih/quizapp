import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, UserPlus, User, Mail, Lock, Eye, EyeOff, Check, X, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useSettings } from '../../context/SettingsContext';
import { notify } from '../../services/notificationService';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import BrandLogo from '../../components/BrandLogo';
import InputField from '../../components/ui/InputField';
import usePageSeo from '../../hooks/usePageSeo';
import { trackSignUp, trackLogin } from '../../utils/analytics';

function GoogleIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
        </svg>
    );
}

const loadGoogleGsiScript = () => {
    return new Promise((resolve) => {
        if (typeof window === 'undefined') return resolve(null);
        if (window.google?.accounts) return resolve(window.google);

        const existing = document.getElementById('google-gsi-client') ||
                         document.querySelector('script[src*="accounts.google.com/gsi/client"]');
        if (existing) {
            if (window.google?.accounts) return resolve(window.google);
            let settled = false;
            const finish = (val) => {
                if (settled) return;
                settled = true;
                clearInterval(pollTimer);
                clearTimeout(timeoutTimer);
                resolve(val);
            };
            const pollTimer = setInterval(() => {
                if (window.google?.accounts) {
                    finish(window.google);
                }
            }, 100);
            const timeoutTimer = setTimeout(() => {
                if (window.google?.accounts) {
                    finish(window.google);
                } else {
                    const retryScript = document.createElement('script');
                    retryScript.src = 'https://accounts.google.com/gsi/client';
                    retryScript.async = true;
                    retryScript.onload = () => finish(window.google || null);
                    retryScript.onerror = () => finish(null);
                    document.head.appendChild(retryScript);
                }
            }, 2500);
            existing.addEventListener('load', () => finish(window.google));
            existing.addEventListener('error', () => finish(null));
            return;
        }

        const script = document.createElement('script');
        script.id = 'google-gsi-client';
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => resolve(window.google);
        script.onerror = () => resolve(null);
        document.head.appendChild(script);
    });
};

const fnv1aHex = (str, seed) => {
    let h = seed >>> 0;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
};

const clientIdFingerprint = (value) =>
    fnv1aHex(value, 0x811c9dc5) + fnv1aHex(value, 0x9e3779b9);

// Irreversible fingerprints of retired/deleted/typo OAuth Client IDs (no raw Client IDs in source)
const RETIRED_GOOGLE_CLIENT_ID_FINGERPRINTS = new Set([
    '0c066aced9b31e7a',
    '3ec9e17971a3549d',
    '2dcb0bb6af99789a'
]);

const resolveGoogleClientId = (rawValue) => {
    const cleaned = String(rawValue || '').trim().replace(/^["']+|["']+$/g, '').trim();
    if (
        !cleaned ||
        cleaned.includes('your_google_client_id') ||
        cleaned.includes('your_google_oauth') ||
        cleaned.includes('replace-with-new-google') ||
        cleaned.includes('<') ||
        cleaned.includes('>') ||
        RETIRED_GOOGLE_CLIENT_ID_FINGERPRINTS.has(clientIdFingerprint(cleaned)) ||
        !cleaned.endsWith('.apps.googleusercontent.com')
    ) {
        return '';
    }
    return cleaned;
};

export default function Auth({ initialMode = 'login' }) {
    const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');

    usePageSeo({
        title: isSignUp
            ? 'Sign Up: Free Quizzes, Practice & Certificates | Hangbug'
            : 'Sign In: Free Quizzes, Practice & Certificates | Hangbug',
        description: isSignUp
            ? 'Create a free Hangbug account for interactive coding quizzes, hands-on practice, progress tracking, and verifiable completion certificates.'
            : 'Sign in to Hangbug for free interactive coding quizzes, hands-on practice, saved progress tracking, and verifiable completion certificates.',
        canonicalPath: isSignUp ? '/register' : '/login',
        noindex: true,
        disableStructuredData: true
    });
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [rememberMe, setRememberMe] = useState(true);
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const googleWrapperRef = useRef(null);
    const googleBtnRef = useRef(null);
    const tokenClientRef = useRef(null);
    const googleInFlightRef = useRef(false);
    const initializedClientIdRef = useRef('');
    const [googleReady, setGoogleReady] = useState(false);
    const [gisButtonRendered, setGisButtonRendered] = useState(false);
    const isSignUpRef = useRef(isSignUp);
    useEffect(() => { isSignUpRef.current = isSignUp; }, [isSignUp]);

    const { login, signup, loginWithGoogle } = useAuth();
    const { isDark } = useTheme();
    const { settings } = useSettings();
    const googleClientId = useMemo(
        () =>
            resolveGoogleClientId(import.meta.env.VITE_GOOGLE_CLIENT_ID) ||
            resolveGoogleClientId(settings?.googleClientId),
        [settings?.googleClientId]
    );
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const redirectParam = queryParams.get('redirect') || queryParams.get('from');
    const fromLocation = typeof location.state?.from === 'object' && location.state?.from !== null ? location.state.from : null;
    const from = (typeof location.state?.from === 'string' ? location.state.from : fromLocation?.pathname) ||
                 redirectParam ||
                 '/dashboard';
    const fromState = fromLocation?.state;

    const getTargetDestination = (user) => {
        if (from && from !== '/dashboard' && from !== '/dashboard/') {
            return from;
        }
        return user?.role === 'admin' ? '/dashboard/admin' : '/dashboard';
    };

    const navigateAfterAuth = (user) => {
        const destination = getTargetDestination(user);
        const preserveState = destination === from && fromState !== undefined;
        navigate(destination, { replace: true, ...(preserveState ? { state: fromState } : {}) });
    };

    // Real-time password requirement validations
    const passwordChecks = useMemo(() => {
        return {
            hasLength: password.length >= 8,
            hasUpper: /[A-Z]/.test(password),
            hasNumber: /[0-9]/.test(password)
        };
    }, [password]);

    const isPasswordValid = passwordChecks.hasLength && passwordChecks.hasUpper && passwordChecks.hasNumber;

    const createOAuthTokenClient = (google, googleClientId) => {
        if (!google?.accounts?.oauth2) return null;
        return google.accounts.oauth2.initTokenClient({
            client_id: googleClientId,
            scope: 'email profile openid',
            prompt: 'select_account',
            callback: async (tokenResponse) => {
                if (tokenResponse?.error) {
                    googleInFlightRef.current = false;
                    setGoogleLoading(false);
                    if (tokenResponse.error === 'popup_closed_by_user') {
                        return;
                    }
                    if (tokenResponse.error === 'access_denied') {
                        setErrorMessage('Google Sign-In was cancelled.');
                        return;
                    }
                    setErrorMessage(tokenResponse.error_description || tokenResponse.error || 'Google authentication failed.');
                    return;
                }

                if (!tokenResponse?.access_token) {
                    googleInFlightRef.current = false;
                    setGoogleLoading(false);
                    setErrorMessage('Google Sign-In returned no access token.');
                    return;
                }

                if (googleInFlightRef.current) return;
                googleInFlightRef.current = true;
                setErrorMessage('');
                setGoogleLoading(true);
                try {
                    const user = await loginWithGoogle({ accessToken: tokenResponse.access_token });
                    if (user) {
                        if (isSignUpRef.current) {
                            trackSignUp('google');
                        } else {
                            trackLogin('google');
                        }
                        navigateAfterAuth(user);
                    }
                } catch (err) {
                    setErrorMessage(err.message || 'Google Sign-In failed');
                } finally {
                    googleInFlightRef.current = false;
                    setGoogleLoading(false);
                }
            },
            error_callback: (nonOAuthError) => {
                googleInFlightRef.current = false;
                setGoogleLoading(false);
                if (nonOAuthError?.type === 'popup_blocked') {
                    setErrorMessage('Google Sign-In popup was blocked by your browser. Please allow popups for this site and try again.');
                } else if (nonOAuthError?.type !== 'popup_closed') {
                    setErrorMessage(nonOAuthError?.message || 'Google Sign-In window could not be opened.');
                }
            }
        });
    };

    // Initialize Google Identity Services (ID-token flow & OAuth2 popup client)
    useEffect(() => {
        if (!googleClientId) {
            setGoogleReady(false);
            setGisButtonRendered(false);
            return;
        }
        if (initializedClientIdRef.current === googleClientId && window.google?.accounts?.id) {
            setGoogleReady(true);
            return;
        }

        let cancelled = false;
        loadGoogleGsiScript().then((google) => {
            if (cancelled || !google?.accounts) return;

            if (google.accounts.oauth2) {
                try {
                    tokenClientRef.current = createOAuthTokenClient(google, googleClientId);
                } catch (err) {
                    console.warn('[Google OAuth2 Init Warning]:', err);
                }
            }

            if (google.accounts.id) {
                try {
                    google.accounts.id.initialize({
                        client_id: googleClientId,
                        ux_mode: 'popup',
                        auto_select: false,
                        cancel_on_tap_outside: true,
                        callback: async (response) => {
                            if (!response?.credential) {
                                setErrorMessage('Google Sign-In was cancelled or returned no credential.');
                                return;
                            }
                            // Prevent duplicate login requests
                            if (googleInFlightRef.current) return;
                            googleInFlightRef.current = true;
                            setErrorMessage('');
                            setGoogleLoading(true);
                            try {
                                const user = await loginWithGoogle({ credential: response.credential });
                                if (user) {
                                    if (isSignUpRef.current) {
                                        trackSignUp('google');
                                    } else {
                                        trackLogin('google');
                                    }
                                    navigateAfterAuth(user);
                                }
                            } catch (err) {
                                setErrorMessage(err.message || 'Google Sign-In failed');
                            } finally {
                                googleInFlightRef.current = false;
                                setGoogleLoading(false);
                            }
                        }
                    });
                    initializedClientIdRef.current = googleClientId;
                    setGoogleReady(true);
                } catch (err) {
                    console.warn('[Google Identity Init Warning]:', err);
                    setGoogleReady(false);
                }
            }
        });
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [googleClientId]);

    // Render the official Google Sign-In button on HTTPS and localhost origins
    useEffect(() => {
        if (!googleReady || !googleBtnRef.current || !window.google?.accounts?.id) {
            setGisButtonRendered(false);
            return;
        }
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        const protocol = typeof window !== 'undefined' ? window.location.protocol : '';
        const isAllowedOrigin =
            protocol === 'https:' ||
            host === 'localhost' ||
            host === '127.0.0.1';
        if (!isAllowedOrigin) {
            setGisButtonRendered(false);
            return;
        }

        const el = googleBtnRef.current;
        const renderGisButton = () => {
            if (!googleBtnRef.current || !window.google?.accounts?.id) return;
            const wrapperWidth = googleWrapperRef.current?.clientWidth || el.parentElement?.clientWidth || 360;
            const containerWidth = Math.min(400, Math.max(200, Math.floor(wrapperWidth)));
            el.innerHTML = '';
            try {
                window.google.accounts.id.renderButton(el, {
                    type: 'standard',
                    theme: isDark ? 'filled_black' : 'outline',
                    size: 'large',
                    shape: 'rectangular',
                    text: isSignUp ? 'signup_with' : 'continue_with',
                    logo_alignment: 'left',
                    width: containerWidth
                });
                setGisButtonRendered(el.childElementCount > 0);
            } catch (err) {
                console.warn('[Google Button Render Warning]:', err);
                setGisButtonRendered(false);
            }
        };

        renderGisButton();

        if (typeof ResizeObserver !== 'undefined' && googleWrapperRef.current) {
            let lastWidth = Math.floor(googleWrapperRef.current.clientWidth);
            const observer = new ResizeObserver((entries) => {
                for (const entry of entries) {
                    const nextWidth = Math.floor(entry.contentRect.width);
                    if (Math.abs(nextWidth - lastWidth) >= 12) {
                        lastWidth = nextWidth;
                        renderGisButton();
                    }
                }
            });
            observer.observe(googleWrapperRef.current);
            return () => observer.disconnect();
        }
    }, [googleReady, isSignUp, isDark]);

    const handleGoogleAuth = async () => {
        if (googleInFlightRef.current || googleLoading) return;
        setErrorMessage('');

        // If user opened http://localhost:3000 locally, redirect to http://localhost:5173 (the registered Google JS origin)
        if (
            typeof window !== 'undefined' &&
            (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
            window.location.port &&
            window.location.port !== '5173'
        ) {
            try {
                const probe = await fetch('http://localhost:5173/api/health', { mode: 'cors' });
                if (probe.ok) {
                    window.location.href = `http://localhost:5173${window.location.pathname}${window.location.search}`;
                    return;
                }
            } catch {
                // Continue if 5173 is not reachable
            }
        }

        if (!googleClientId) {
            setErrorMessage('Google Sign-In is unavailable until a valid Google OAuth Web Client ID is configured.');
            return;
        }
        setGoogleLoading(true);

        try {
            if (tokenClientRef.current) {
                tokenClientRef.current.requestAccessToken();
                return;
            }

            const google = window.google?.accounts?.oauth2 ? window.google : await loadGoogleGsiScript();
            if (!google?.accounts?.oauth2) {
                throw new Error('Google Sign-In script could not be loaded. Please disable ad-blockers or check your internet connection.');
            }

            const client = createOAuthTokenClient(google, googleClientId);
            if (!client) {
                throw new Error('Could not initialize Google Sign-In client.');
            }
            tokenClientRef.current = client;
            client.requestAccessToken();
        } catch (err) {
            setGoogleLoading(false);
            setErrorMessage(err.message || 'Google Sign-In failed');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        if (isSignUp) {
            if (!name.trim()) {
                const msg = 'Please enter your full name.';
                setErrorMessage(msg);
                notify.warning({ title: 'Action required', description: msg });
                return;
            }
            if (!isPasswordValid) {
                const msg = 'Password must satisfy all security requirements (8+ chars, uppercase, number).';
                setErrorMessage(msg);
                notify.warning({ title: 'Weak password', description: msg });
                return;
            }
            if (password !== confirm) {
                const msg = 'Passwords do not match.';
                setErrorMessage(msg);
                notify.warning({ title: 'Passwords mismatch', description: msg });
                return;
            }
        } else if (!email.trim() || !password) {
            const msg = 'Please complete all required fields.';
            setErrorMessage(msg);
            notify.warning({ title: 'Action required', description: msg });
            return;
        }

        setLoading(true);

        try {
            if (isSignUp) {
                const user = await signup(name, email, password);
                if (user) {
                    trackSignUp('email');
                    navigateAfterAuth(user);
                }
            } else {
                const user = await login(email, password);
                if (user) {
                    trackLogin('email');
                    navigateAfterAuth(user);
                }
            }
        } catch (err) {
            setErrorMessage(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--page-bg)] text-[var(--foreground)] flex flex-col transition-colors duration-300">
            <Navbar />
            <main className="flex-1 flex flex-col items-center justify-start sm:justify-center px-4 pt-24 sm:pt-28 pb-12 w-full">
                <div className="w-full max-w-md animate-fade-up">
                    {/* Brand Header */}
                    <div className="text-center mb-4 sm:mb-6">
                        <BrandLogo variant="mark" size="lg" className="mx-auto mb-2" />
                        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--foreground)] mb-1">
                            {isSignUp ? 'Create your Account' : 'Welcome back to Hangbug'}
                        </h1>
                        <p className="text-[var(--foreground-secondary)] text-xs sm:text-sm">
                            {isSignUp
                                ? 'Join thousands of developers testing and certifying their skills.'
                                : 'Sign in to access your quizzes, track scores, and manage certificates.'}
                        </p>
                    </div>

                    {/* Mode Toggle Pills */}
                    <div className="bg-[var(--muted-bg)] p-1 rounded-2xl border border-[var(--card-border)] mb-4 flex items-center justify-between shadow-inner">
                        <button
                            type="button"
                            onClick={() => { setIsSignUp(false); setErrorMessage(''); }}
                            className={`flex-1 py-2 min-h-10 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                                !isSignUp
                                    ? 'bg-[#163B34] text-[#FCFAF4] shadow-sm'
                                    : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                            }`}
                        >
                            <LogIn size={14} /> Sign In
                        </button>
                        <button
                            type="button"
                            onClick={() => { setIsSignUp(true); setErrorMessage(''); }}
                            className={`flex-1 py-2 min-h-10 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                                isSignUp
                                    ? 'bg-[#163B34] text-[#FCFAF4] shadow-sm'
                                    : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                            }`}
                        >
                            <UserPlus size={14} /> Sign Up
                        </button>
                    </div>

                    {/* Main Auth Card */}
                    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-4 xs:p-5 sm:p-6 shadow-lg">
                        {/* Google Sign-In Button */}
                        <div ref={googleWrapperRef} className="mb-4 w-full">
                            {googleLoading ? (
                                <button
                                    type="button"
                                    disabled
                                    className="btn-social text-xs sm:text-sm w-full min-h-11 flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--foreground)] font-semibold opacity-80 cursor-not-allowed transition-all"
                                >
                                    <div className="w-4 h-4 border-2 border-[#163B34] dark:border-emerald-400 border-t-transparent rounded-full animate-spin" />
                                    <span>Authenticating with Google...</span>
                                </button>
                            ) : !gisButtonRendered ? (
                                <button
                                    type="button"
                                    onClick={handleGoogleAuth}
                                    disabled={loading || googleLoading}
                                    className="btn-social text-xs sm:text-sm w-full min-h-11 flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] hover:bg-[var(--muted-bg)] text-[var(--foreground)] font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    <GoogleIcon />
                                    <span>{isSignUp ? 'Sign up with Google' : 'Continue with Google'}</span>
                                </button>
                            ) : null}
                            <div
                                ref={googleBtnRef}
                                className={
                                    gisButtonRendered && !googleLoading
                                        ? `w-full flex justify-center min-h-11 overflow-hidden rounded-lg${loading ? ' pointer-events-none opacity-60' : ''}`
                                        : 'hidden'
                                }
                                aria-hidden={!(gisButtonRendered && !googleLoading)}
                            />
                        </div>

                        <div className="relative mb-4">
                            <div className="divider" />
                            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 text-[10px] sm:text-xs font-semibold text-[var(--foreground-secondary)] bg-[var(--card-bg)]">
                                or with email
                            </span>
                        </div>

                        {/* Success Alert Box (e.g. from password reset) */}
                        {location.state?.message && !errorMessage && (
                            <div role="status" aria-live="polite" className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2 animate-fade-in">
                                <Check size={16} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                                <span>{location.state.message}</span>
                            </div>
                        )}

                        {/* Error Alert Box if any */}
                        {errorMessage && (
                            <div role="alert" aria-live="assertive" className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-200 text-xs flex items-start gap-2 animate-fade-in">
                                <ShieldAlert size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        {/* Honest Free Account Benefits (Sign Up Mode) */}
                        {isSignUp && (
                            <div className="mb-4 p-3 rounded-xl bg-[var(--muted-bg)]/70 border border-[var(--card-border)] space-y-1 text-[11px] text-[var(--foreground-muted)]">
                                <p className="font-bold text-[var(--foreground)]">Free account includes:</p>
                                <p className="flex items-center gap-1.5"><Check size={12} className="text-[#193D35] dark:text-emerald-400 shrink-0" aria-hidden="true" /> Save &amp; resume quizzes across web and Android</p>
                                <p className="flex items-center gap-1.5"><Check size={12} className="text-[#193D35] dark:text-emerald-400 shrink-0" aria-hidden="true" /> Track quiz scores, accuracy, and leaderboard XP</p>
                                <p className="flex items-center gap-1.5"><Check size={12} className="text-[#193D35] dark:text-emerald-400 shrink-0" aria-hidden="true" /> Unlock score-based completion certificates at 80%+</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-3.5">
                            {/* Full Name field in Sign Up mode */}
                            {isSignUp && (
                                <InputField
                                    label="Full Name"
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="John Doe"
                                    prefixIcon={<User size={16} />}
                                    autoComplete="name"
                                    className="animate-fade-in"
                                />
                            )}

                            {/* Email field */}
                            <InputField
                                label="Email Address"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                prefixIcon={<Mail size={16} />}
                                autoComplete="email"
                            />

                            {/* Password fields */}
                            {isSignUp ? (
                                <>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in">
                                        <InputField
                                            label="Password"
                                            type={showPass ? 'text' : 'password'}
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Password123"
                                            prefixIcon={<Lock size={16} />}
                                            autoComplete="new-password"
                                            suffix={
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPass(!showPass)}
                                                    className="input-suffix-action"
                                                    aria-label={showPass ? 'Hide password' : 'Show password'}
                                                >
                                                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                                                </button>
                                            }
                                        />

                                        <InputField
                                            label="Confirm Password"
                                            type={showConfirm ? 'text' : 'password'}
                                            required
                                            value={confirm}
                                            onChange={(e) => setConfirm(e.target.value)}
                                            placeholder="Confirm password"
                                            prefixIcon={<Lock size={16} />}
                                            autoComplete="new-password"
                                            suffix={
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirm(!showConfirm)}
                                                    className="input-suffix-action"
                                                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                                                >
                                                    {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                                                </button>
                                            }
                                        />
                                    </div>

                                    {/* Visual Password Requirements Checklist */}
                                    <div className="p-3 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] space-y-1.5 text-xs">
                                        <p className="text-[11px] font-semibold text-[var(--foreground-secondary)] mb-1">
                                            Password requirements:
                                        </p>
                                        <div className="grid grid-cols-1 gap-1">
                                            <div className={`flex items-center gap-1.5 text-[11px] ${passwordChecks.hasLength ? 'text-emerald-600 font-medium' : 'text-[var(--foreground-muted)]'}`}>
                                                {passwordChecks.hasLength ? <Check size={13} className="text-emerald-600 shrink-0" /> : <X size={13} className="text-gray-400 shrink-0" />}
                                                <span>At least 8 characters</span>
                                            </div>
                                            <div className={`flex items-center gap-1.5 text-[11px] ${passwordChecks.hasUpper ? 'text-emerald-600 font-medium' : 'text-[var(--foreground-muted)]'}`}>
                                                {passwordChecks.hasUpper ? <Check size={13} className="text-emerald-600 shrink-0" /> : <X size={13} className="text-gray-400 shrink-0" />}
                                            <span>At least one uppercase letter (A-Z)</span>
                                            </div>
                                            <div className={`flex items-center gap-1.5 text-[11px] ${passwordChecks.hasNumber ? 'text-emerald-600 font-medium' : 'text-[var(--foreground-muted)]'}`}>
                                                {passwordChecks.hasNumber ? <Check size={13} className="text-emerald-600 shrink-0" /> : <X size={13} className="text-gray-400 shrink-0" />}
                                                <span>At least one number (0-9)</span>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-1">
                                    <InputField
                                        label="Password"
                                        labelRight={
                                            <Link to="/forgot-password" className="text-xs font-semibold text-[#163B34] dark:text-[#34D399] hover:underline">
                                                Forgot password?
                                            </Link>
                                        }
                                        type={showPass ? 'text' : 'password'}
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        prefixIcon={<Lock size={16} />}
                                        autoComplete="current-password"
                                        suffix={
                                            <button
                                                type="button"
                                                onClick={() => setShowPass(!showPass)}
                                                className="input-suffix-action"
                                                aria-label={showPass ? 'Hide password' : 'Show password'}
                                            >
                                                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                                            </button>
                                        }
                                    />

                                    {/* Remember Me Checkbox */}
                                    <div className="pt-2 flex items-center">
                                        <label className="flex items-center gap-2 min-h-9 text-xs text-[var(--foreground-secondary)] cursor-pointer select-none">
                                            <input
                                                type="checkbox"
                                                checked={rememberMe}
                                                onChange={(e) => setRememberMe(e.target.checked)}
                                                className="w-4 h-4 rounded border-gray-300 text-[#163B34] focus:ring-[#163B34]"
                                            />
                                            <span>Remember me on this device</span>
                                        </label>
                                    </div>
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading || (isSignUp && !isPasswordValid)}
                                className="btn-primary w-full py-2.5 min-h-11 rounded-xl text-xs sm:text-sm mt-2 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed bg-[#163B34] hover:bg-[#1F4D44] text-white"
                            >
                                {loading ? (
                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : isSignUp ? (
                                    <>
                                        <UserPlus size={15} /> Create Free Account
                                    </>
                                ) : (
                                    <>
                                        <LogIn size={15} /> Sign In
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="divider my-4" />

                        {/* State Toggle Link */}
                        <p className="text-center text-xs text-[var(--foreground-secondary)]">
                            {isSignUp ? (
                                <>
                                    Already have an account?{' '}
                                    <button
                                        type="button"
                                        onClick={() => { setIsSignUp(false); setErrorMessage(''); }}
                                        className="font-semibold text-[#163B34] dark:text-emerald-400 hover:underline cursor-pointer"
                                    >
                                        Sign In
                                    </button>
                                </>
                            ) : (
                                <>
                                    Don't have an account?{' '}
                                    <button
                                        type="button"
                                        onClick={() => { setIsSignUp(true); setErrorMessage(''); }}
                                        className="font-semibold text-[#163B34] dark:text-emerald-400 hover:underline cursor-pointer"
                                    >
                                        Create a free account
                                    </button>
                                </>
                            )}
                        </p>
                        <p className="text-center text-[11px] text-[var(--foreground-muted)] mt-2.5">
                            Just exploring?{' '}
                            <Link to="/technologies" className="font-semibold text-[#163B34] dark:text-emerald-400 hover:underline">
                                Browse quizzes &amp; coding games
                            </Link>
                        </p>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
