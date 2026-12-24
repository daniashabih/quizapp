export const MONETAG_ZONE_ID = '12511165';
export const MONETAG_SCRIPT_ID = 'monetag-skillful-tag';
export const MONETAG_SCRIPT_URL = 'https://nap5k.com/tag.min.js';

const ALLOWED_EXACT_PATHS = new Set([
    '/',
    '/dashboard',
    '/quiz/start',
    '/quiz/result',
    '/technologies',
    '/questions',
    '/leaderboard',
    '/games',
    '/blog'
]);

const ALLOWED_BLOG_DETAIL_REGEX = /^\/blog\/[^/]+$/;
const ALLOWED_QUESTION_DETAIL_REGEX = /^\/questions\/[^/]+$/;
const ALLOWED_TECH_DETAIL_REGEX = /^\/technologies\/(?!level$)[^/]+$/;

let monetagScriptRequested = false;
let monetagDomObserver = null;

/**
 * Checks whether a pathname is allowed to display Monetag In-Page Push ads.
 * Excludes admin, SEO studio, auth, legal, certificate view, full leaderboard,
 * dashboard sub-pages, and active game canvas routes.
 */
export function isAllowedMonetagPath(pathname = '') {
    if (typeof pathname !== 'string' || !pathname) return false;
    const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    if (ALLOWED_EXACT_PATHS.has(clean)) return true;
    return (
        ALLOWED_BLOG_DETAIL_REGEX.test(clean) ||
        ALLOWED_QUESTION_DETAIL_REGEX.test(clean) ||
        ALLOWED_TECH_DETAIL_REGEX.test(clean)
    );
}

export function isKnownAppOrGoogleElement(node) {
    if (!node || node.nodeType !== 1) return true;
    const id = node.id || '';
    const name = node.getAttribute?.('name') || '';
    const tagName = (node.tagName || '').toUpperCase();
    const className = typeof node.className === 'string'
        ? node.className
        : (node.className?.baseVal || '');

    if (id === 'root' || id === 'theme-transition-overlay' || id === MONETAG_SCRIPT_ID) {
        return true;
    }
    if (['SCRIPT', 'STYLE', 'LINK', 'META', 'NOSCRIPT'].includes(tagName)) {
        return true;
    }
    if (node.getAttribute?.('role') === 'dialog' || node.hasAttribute?.('data-hangbug-portal')) {
        return true;
    }
    if (
        id.startsWith('google') ||
        id.startsWith('aswift_') ||
        id.includes('fc-') ||
        name.startsWith('google') ||
        name.startsWith('aswift_') ||
        className.includes('fc-') ||
        className.includes('google') ||
        className.includes('adsbygoogle')
    ) {
        return true;
    }
    if (
        node.classList?.contains('adsbygoogle') ||
        node.classList?.contains('google-auto-placed') ||
        node.hasAttribute?.('data-ad-client') ||
        node.hasAttribute?.('data-ad-status')
    ) {
        return true;
    }
    if (node.querySelector?.('[role="dialog"]')) {
        return true;
    }
    if (
        node.querySelector?.(
            '.adsbygoogle, .google-auto-placed, [id^="aswift_"], iframe[name^="google"], iframe[src*="googlesyndication"], iframe[src*="doubleclick"]'
        )
    ) {
        return true;
    }
    return false;
}

function tagInjectedNode(node) {
    if (!monetagScriptRequested || isKnownAppOrGoogleElement(node)) return;
    if (!node.hasAttribute('data-monetag-injected')) {
        node.setAttribute('data-monetag-injected', 'true');
    }
}

function ensureMonetagDomObserver() {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
        return;
    }
    if (monetagDomObserver) return;

    monetagDomObserver = new MutationObserver((mutations) => {
        if (!monetagScriptRequested) return;
        for (const mutation of mutations) {
            for (const node of mutation.addedNodes) {
                tagInjectedNode(node);
            }
        }
    });

    if (document.documentElement) {
        monetagDomObserver.observe(document.documentElement, { childList: true });
    }
    if (document.body) {
        monetagDomObserver.observe(document.body, { childList: true });
    }
}

/**
 * Activates Monetag In-Page Push (Skillful tag) on eligible routes.
 * Injects the remote script once and un-hides any previously injected DOM nodes.
 */
export function activateMonetagInPagePush(zoneId = MONETAG_ZONE_ID) {
    if (typeof document === 'undefined') return;

    document.documentElement?.setAttribute('data-monetag-active', 'true');
    monetagScriptRequested = true;
    ensureMonetagDomObserver();

    const existingScript = document.getElementById(MONETAG_SCRIPT_ID)
        || document.querySelector('script[src*="nap5k.com/tag.min.js"]');

    if (existingScript) return;

    const target = [document.documentElement, document.body].filter(Boolean).pop();
    if (!target) return;

    const script = document.createElement('script');
    script.id = MONETAG_SCRIPT_ID;
    script.async = true;
    script.dataset.zone = String(zoneId);
    script.src = MONETAG_SCRIPT_URL;
    target.appendChild(script);
}

/**
 * Hides any Monetag-injected floating DOM nodes without reloading the page
 * (preserving React Router location.state for Quiz and Result routes).
 */
export function deactivateMonetagInPagePush() {
    if (typeof document === 'undefined') return;
    document.documentElement?.setAttribute('data-monetag-active', 'false');
}
