import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Menu,
    X,
    LayoutDashboard,
    LogOut,
    Award,
    User,
    Settings,
    BookOpen,
    Trophy,
    Home,
    ShieldCheck,
    Globe,
    Gamepad2,
    Newspaper,
    MessageSquareText,
    Code2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
    const [drawerMounted, setDrawerMounted] = useState(false);
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { user, logout, isAdmin } = useAuth();
    const location = useLocation();

    const openMobileMenu = () => {
        setDrawerMounted(true);
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => setDrawerVisible(true));
        });
    };

    const closeMobileMenu = () => {
        setDrawerVisible(false);
    };

    useEffect(() => {
        if (!drawerVisible && drawerMounted) {
            const timer = window.setTimeout(() => setDrawerMounted(false), 260);
            return () => window.clearTimeout(timer);
        }
    }, [drawerVisible, drawerMounted]);

    useEffect(() => {
        setDrawerVisible(false);
    }, [location.pathname, location.hash]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (!drawerMounted) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') closeMobileMenu();
        };
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [drawerMounted]);

    const certificatesPath = user ? '/dashboard/certificates' : '/certificate/view';

    // Exact 6 centered navigation items matching the Hangbug redesign specification
    const centerNavLinks = [
        { name: 'Technologies', path: '/technologies', id: 'technologies' },
        { name: 'Quizzes', path: '/technologies#quiz-tracks', id: 'quizzes' },
        { name: 'Games', path: '/games', id: 'games' },
        { name: 'Leaderboard', path: '/leaderboard', id: 'leaderboard' },
        { name: 'Certificates', path: certificatesPath, id: 'certificates' },
        { name: 'Blog', path: '/blog', id: 'blog' },
    ];

    // Mobile/Tablet drawer navigation items (retains full route access including Q&A, Dashboard, Admin)
    const drawerNavLinks = [
        { name: 'Home', path: '/', icon: Home, id: 'home' },
        { name: 'Technologies', path: '/technologies', icon: Code2, id: 'technologies' },
        { name: 'Quizzes', path: '/technologies#quiz-tracks', icon: BookOpen, id: 'quizzes' },
        { name: 'Games', path: '/games', icon: Gamepad2, id: 'games' },
        { name: 'Leaderboard', path: '/leaderboard', icon: Trophy, id: 'leaderboard' },
        { name: 'Certificates', path: certificatesPath, icon: Award, id: 'certificates' },
        { name: 'Blog', path: '/blog', icon: Newspaper, id: 'blog' },
        { name: 'Q&A', path: '/questions', icon: MessageSquareText, id: 'questions' },
        ...(user ? [
            { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, id: 'dashboard' },
        ] : []),
        ...(isAdmin ? [
            { name: 'Admin Panel', path: '/admin', icon: ShieldCheck, id: 'admin' },
            { name: 'SEO & Growth', path: '/dashboard/seo', icon: Globe, id: 'seo' },
        ] : []),
    ];

    const isItemActive = (item) => {
        const { pathname, hash } = location;
        if (item.id === 'home') return pathname === '/';
        if (item.id === 'technologies') {
            return (pathname === '/technologies' && hash !== '#quiz-tracks') || pathname.startsWith('/technologies/');
        }
        if (item.id === 'quizzes') {
            return (pathname === '/technologies' && hash === '#quiz-tracks') || pathname.startsWith('/quiz');
        }
        if (item.id === 'certificates') {
            return pathname.startsWith('/certificate') || pathname.startsWith('/dashboard/certificates');
        }
        return pathname === item.path || pathname.startsWith(`${item.path}/`);
    };

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
                    scrolled
                        ? 'bg-[var(--nav-bg)] backdrop-blur-md border-b border-[var(--card-border)] shadow-2xs'
                        : 'bg-[var(--page-bg)]/85 backdrop-blur-xs border-b border-transparent'
                }`}
            >
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#193D35] focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
                >
                    Skip to main content
                </a>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
                    {/* Left: Hangbug Logo */}
                    <Link to="/" className="flex items-center group shrink-0">
                        <BrandLogo variant="compact" size="md" loading="eager" fetchPriority="high" />
                    </Link>

                    {/* Center: Clean Horizontal Navigation */}
                    <nav aria-label="Main navigation" className="hidden lg:flex flex-1 items-center justify-center gap-6 xl:gap-8">
                        {centerNavLinks.map((link) => {
                            const active = isItemActive(link);
                            return (
                                <Link
                                    key={link.id}
                                    to={link.path}
                                    className={`relative py-1.5 text-[13.5px] xl:text-sm whitespace-nowrap transition-colors duration-200 ${
                                        active
                                            ? 'font-semibold text-[#193D35] dark:text-emerald-300'
                                            : 'font-medium text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                                    }`}
                                >
                                    {link.name}
                                    <span
                                        aria-hidden="true"
                                        className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#193D35] dark:bg-emerald-400 transition-transform duration-200 origin-center ${
                                            active ? 'scale-x-100' : 'scale-x-0'
                                        }`}
                                    />
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right: Theme Toggle + Sign In & Get Started (or Authenticated User Actions) */}
                    <div className="hidden lg:flex shrink-0 items-center gap-2.5">
                        <ThemeToggle />

                        {user ? (
                            <div className="flex shrink-0 items-center gap-2">
                                <Link
                                    to="/dashboard"
                                    className="px-3.5 py-2 rounded-[10px] border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[#193D35] dark:hover:border-emerald-400 text-xs font-semibold text-[var(--foreground)] transition-all whitespace-nowrap"
                                >
                                    Dashboard
                                </Link>
                                {isAdmin && (
                                    <Link
                                        to="/admin"
                                        className="px-3 py-2 rounded-[10px] bg-[#F3E5C5]/75 dark:bg-emerald-500/15 border border-[#E2D0A6] dark:border-emerald-500/30 text-xs font-semibold text-[#193D35] dark:text-emerald-300 hover:opacity-90 transition-all whitespace-nowrap"
                                    >
                                        Admin
                                    </Link>
                                )}
                                <Link
                                    to="/dashboard/profile"
                                    className="flex shrink-0 items-center gap-2 px-2.5 py-1.5 rounded-[10px] bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[#193D35] dark:hover:border-emerald-400 transition-all text-xs font-semibold"
                                >
                                    <div className="w-6 h-6 rounded-lg bg-[#193D35] flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                                        {user.name?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <span className="max-w-[7rem] truncate">{user.name}</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={logout}
                                    title="Logout"
                                    aria-label="Logout"
                                    className="p-2 min-h-10 min-w-10 inline-flex items-center justify-center rounded-[10px] border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--foreground-muted)] hover:text-red-500 hover:border-red-500/30 transition-all cursor-pointer"
                                >
                                    <LogOut size={16} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex shrink-0 items-center gap-2.5">
                                <Link
                                    to="/login"
                                    className="px-4 py-2 rounded-[10px] border border-[#D8D3C8] dark:border-[#2A3832] bg-[#F2EFE7] dark:bg-[#18221E] hover:border-[#193D35] dark:hover:border-emerald-400 hover:bg-[#EAE5D8] dark:hover:bg-[#222E29] text-[13px] font-semibold text-[var(--foreground)] whitespace-nowrap transition-all duration-200"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-4.5 py-2 rounded-[10px] bg-[#193D35] hover:bg-[#122C26] dark:bg-[#25544A] dark:hover:bg-[#2F6B5E] dark:border dark:border-emerald-400/30 text-white text-[13px] font-semibold shadow-2xs hover:shadow-sm whitespace-nowrap transition-all duration-200"
                                >
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile & Tablet Controls */}
                    <div className="ml-auto flex shrink-0 items-center gap-2 lg:hidden">
                        <ThemeToggle />
                        <button
                            type="button"
                            onClick={openMobileMenu}
                            aria-label="Open menu"
                            aria-expanded={drawerVisible}
                            className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--foreground)] hover:bg-[var(--muted-bg)] transition-colors cursor-pointer"
                        >
                            <Menu size={20} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile & Tablet Slide-Out Drawer */}
            {drawerMounted && (
                <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Site navigation">
                    <div
                        className={`fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300 ease-out ${
                            drawerVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
                        }`}
                        onClick={closeMobileMenu}
                    />
                    <div
                        className={`fixed right-0 top-0 bottom-0 w-[min(20rem,88vw)] bg-[var(--sidebar-bg)] border-l border-[var(--card-border)] p-4 sm:p-5 flex flex-col justify-between shadow-2xl transition-transform duration-300 ease-out ${
                            drawerVisible ? 'translate-x-0' : 'translate-x-full'
                        }`}
                    >
                        <div className="flex items-center justify-between pb-3.5 border-b border-[var(--card-border)] shrink-0">
                            <BrandLogo variant="compact" size="sm" />
                            <button
                                type="button"
                                onClick={closeMobileMenu}
                                aria-label="Close menu"
                                className="min-h-10 min-w-10 inline-flex items-center justify-center rounded-xl text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--muted-bg)] transition-colors cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex-1 min-h-0 overflow-y-auto py-3 space-y-4">
                            {user && (
                                <div className="p-3 rounded-xl bg-[var(--muted-bg)] border border-[var(--card-border)] flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-[#193D35] flex items-center justify-center text-white font-bold text-sm shrink-0">
                                        {user.name?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-bold text-[var(--foreground)] truncate">{user.name}</p>
                                        <p className="text-[11px] text-[var(--foreground-muted)] truncate">{user.email}</p>
                                    </div>
                                </div>
                            )}

                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--foreground-muted)] mb-1.5 px-1">
                                    Appearance
                                </p>
                                <ThemeToggle variant="segmented" className="w-full justify-between" />
                            </div>

                            <nav className="space-y-1" aria-label="Mobile navigation">
                                {drawerNavLinks.map((link) => {
                                    const Icon = link.icon;
                                    const active = isItemActive(link);
                                    return (
                                        <Link
                                            key={link.id}
                                            to={link.path}
                                            onClick={closeMobileMenu}
                                            className={`flex items-center gap-3 px-3.5 py-2.5 min-h-11 rounded-xl text-xs font-semibold transition-all ${
                                                active
                                                    ? 'bg-[#F3E5C5] dark:bg-emerald-500/15 text-[#193D35] dark:text-emerald-300 border border-[#E2D0A6] dark:border-emerald-500/30'
                                                    : 'text-[var(--foreground-secondary)] hover:bg-[var(--muted-bg)]'
                                            }`}
                                        >
                                            <Icon size={16} className="shrink-0" />
                                            <span className="truncate">{link.name}</span>
                                        </Link>
                                    );
                                })}
                                {user && (
                                    <>
                                        <Link
                                            to="/dashboard/profile"
                                            onClick={closeMobileMenu}
                                            className="flex items-center gap-3 px-3.5 py-2.5 min-h-11 rounded-xl text-xs font-semibold text-[var(--foreground-secondary)] hover:bg-[var(--muted-bg)]"
                                        >
                                            <User size={16} className="shrink-0" /> Profile
                                        </Link>
                                        <Link
                                            to="/dashboard/settings"
                                            onClick={closeMobileMenu}
                                            className="flex items-center gap-3 px-3.5 py-2.5 min-h-11 rounded-xl text-xs font-semibold text-[var(--foreground-secondary)] hover:bg-[var(--muted-bg)]"
                                        >
                                            <Settings size={16} className="shrink-0" /> Settings
                                        </Link>
                                    </>
                                )}
                            </nav>

                            <div className="pt-3 border-t border-[var(--card-border)] space-y-2">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--foreground-muted)] px-1">
                                    Popular Tracks &amp; Support
                                </p>
                                <div className="flex flex-wrap gap-1.5 px-1">
                                    {[
                                        { label: 'HTML', to: '/technologies/html' },
                                        { label: 'JavaScript', to: '/technologies/javascript' },
                                        { label: 'React.js', to: '/technologies/react' },
                                        { label: 'Python', to: '/technologies/python' },
                                        { label: 'MongoDB', to: '/technologies/mongodb' },
                                        { label: 'MySQL', to: '/technologies/mysql' },
                                        { label: 'About', to: '/about' },
                                        { label: 'Contact', to: '/contact' },
                                    ].map((item) => (
                                        <Link
                                            key={item.to}
                                            to={item.to}
                                            onClick={closeMobileMenu}
                                            className="px-2.5 py-1.5 rounded-lg bg-[var(--muted-bg)] border border-[var(--card-border)] text-[11px] font-semibold text-[var(--foreground-secondary)] hover:text-[#193D35] dark:hover:text-emerald-300"
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="pt-3.5 border-t border-[var(--card-border)] shrink-0">
                            {user ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        logout();
                                        closeMobileMenu();
                                    }}
                                    className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 text-xs font-semibold hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                                >
                                    <LogOut size={15} /> Sign Out
                                </button>
                            ) : (
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        to="/login"
                                        onClick={closeMobileMenu}
                                        className="btn-secondary text-xs py-2.5 min-h-11 text-center"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        to="/register"
                                        onClick={closeMobileMenu}
                                        className="btn-primary text-xs py-2.5 min-h-11 text-center"
                                    >
                                        Get Started
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
