export const ADSENSE_CLIENT_ID = 'ca-pub-2412757543318629';
const PUBLISHER_ID = 'pub-2412757543318629';
const FUNDING_CHOICES_SCRIPT_ID = 'google-funding-choices';
const ADSENSE_SCRIPT_ID = 'google-adsense';
const FUNDING_CHOICES_SCRIPT_URL = `https://fundingchoicesmessages.google.com/i/${PUBLISHER_ID}?ers=1`;
export const ADSENSE_SCRIPT_URL = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2412757543318629';

const ALLOWED_EXACT_PATHS = new Set([
    '/',
    '/blog',
    '/questions',
    '/technologies',
    '/games',
    '/leaderboard'
]);

const ALLOWED_EDITORIAL_DETAIL_REGEX = /^\/(blog|questions)\/[^/]+$/;
const ALLOWED_TECH_DETAIL_REGEX = /^\/technologies\/(?!level$)[^/]+$/;

const isAllowedContentPath = (pathname = '') => {
    if (typeof pathname !== 'string' || !pathname) return false;
    const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    if (ALLOWED_EXACT_PATHS.has(clean)) return true;
    return ALLOWED_EDITORIAL_DETAIL_REGEX.test(clean) || ALLOWED_TECH_DETAIL_REGEX.test(clean);
};

let fundingChoicesPromise;
let adsenseReady = false;
const readyListeners = new Set();

function notifyAdSenseReady() {
    adsenseReady = true;
    for (const listener of Array.from(readyListeners)) {
        try {
            listener();
        } catch (err) {
            console.error('[AdSense] Ready listener error.', err);
        }
    }
}

export function isAdSenseReady() {
    return adsenseReady;
}

export function onAdSenseReady(listener) {
    if (typeof listener !== 'function') return () => {};
    if (adsenseReady) {
        listener();
        return () => {};
    }
    readyListeners.add(listener);
    return () => {
        readyListeners.delete(listener);
    };
}

export function isAdSenseScriptLoaded() {
    if (typeof document === 'undefined') return false;
    return Boolean(
        document.getElementById(ADSENSE_SCRIPT_ID) ||
        document.querySelector('script[src*="adsbygoogle.js"]')
    );
}

function hasNamedFrame(frameName) {
    if (typeof window === 'undefined') return false;
    try {
        if (window.frames && window.frames[frameName]) {
            return true;
        }
    } catch {
        // Cross-origin frame access guard
    }
    if (typeof document !== 'undefined' && typeof document.querySelector === 'function') {
        try {
            return Boolean(document.querySelector(`iframe[name="${frameName}"]`));
        } catch {
            return false;
        }
    }
    return false;
}

function ensureGoogleFcQueue() {
    window.googlefc = window.googlefc || {};
    window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
    return window.googlefc;
}

function loadFundingChoices() {
    if (fundingChoicesPromise) return fundingChoicesPromise;

    ensureGoogleFcQueue();

    fundingChoicesPromise = new Promise((resolve, reject) => {
        const existingScript = document.getElementById(FUNDING_CHOICES_SCRIPT_ID);
        if (existingScript) {
            if (
                typeof window.__tcfapi === 'function' ||
                hasNamedFrame('googlefcInactive') ||
                hasNamedFrame('googlefcLoaded')
            ) {
                resolve();
                return;
            }

            let settled = false;
            const settle = (err) => {
                if (settled) return;
                settled = true;
                window.clearTimeout(timerId);
                existingScript.removeEventListener?.('load', onLoad);
                existingScript.removeEventListener?.('error', onError);
                if (err) reject(err);
                else resolve();
            };
            const onLoad = () => settle(null);
            const onError = () => settle(new Error('Google Funding Choices failed to load.'));
            const timerId = window.setTimeout(() => settle(null), 2500);

            existingScript.addEventListener?.('load', onLoad, { once: true });
            existingScript.addEventListener?.('error', onError, { once: true });
            return;
        }

        const script = document.createElement('script');
        script.id = FUNDING_CHOICES_SCRIPT_ID;
        script.async = true;
        script.src = FUNDING_CHOICES_SCRIPT_URL;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Google Funding Choices failed to load.'));
        document.head.appendChild(script);
    }).catch(error => {
        fundingChoicesPromise = null;
        throw error;
    });

    return fundingChoicesPromise;
}

function evaluateActiveTcf(finish, setListenerId) {
    let tcfCalled = false;
    try {
        tcfCalled = true;
        window.__tcfapi('addEventListener', 2, (tcData, success) => {
            setListenerId(tcData?.listenerId);
            if (!success || !tcData) {
                finish(null, false);
                return;
            }

            if (tcData.eventStatus !== 'tcloaded' && tcData.eventStatus !== 'useractioncomplete') {
                return;
            }

            if (tcData.gdprApplies === false || tcData.purpose?.consents?.[1] === true) {
                finish(null, true);
            } else {
                finish(null, false);
            }
        });
    } catch {
        if (tcfCalled) {
            finish(null, false);
        }
    }
}

function waitForTcfStorageConsent(signal) {
    return new Promise((resolve, reject) => {
        const googlefc = ensureGoogleFcQueue();

        let listenerId;
        let settled = false;
        let activeTcfAttached = false;
        let pollId;
        let timeoutId;

        const finish = (error, consent = false) => {
            if (settled) return;
            settled = true;
            if (timeoutId !== undefined) window.clearTimeout(timeoutId);
            if (pollId !== undefined) window.clearInterval(pollId);
            signal?.removeEventListener?.('abort', handleAbort);
            if (listenerId !== undefined && typeof window.__tcfapi === 'function') {
                try {
                    window.__tcfapi('removeEventListener', 2, () => {}, listenerId);
                } catch {
                    // Ignore cleanup errors
                }
            }
            if (error) reject(error);
            else resolve(consent);
        };

        const attachTcfIfReady = () => {
            if (settled || activeTcfAttached) return true;
            if (typeof window.__tcfapi === 'function') {
                activeTcfAttached = true;
                if (pollId !== undefined) {
                    window.clearInterval(pollId);
                    pollId = undefined;
                }
                evaluateActiveTcf(finish, (id) => {
                    listenerId = id;
                });
                return true;
            }
            if (hasNamedFrame('googlefcInactive') || hasNamedFrame('googlefcLoaded')) {
                finish(null, true);
                return true;
            }
            return false;
        };

        const handleAbort = () => finish(new DOMException('Consent check cancelled.', 'AbortError'));

        if (signal?.aborted) {
            handleAbort();
            return;
        }

        signal?.addEventListener?.('abort', handleAbort, { once: true });

        if (attachTcfIfReady()) {
            return;
        }

        timeoutId = window.setTimeout(() => {
            if (typeof window.__tcfapi === 'function') {
                // Active TCF API exists but never emitted tcloaded/useractioncomplete: fail closed.
                finish(null, false);
            } else {
                // No TCF CMP configured or Funding Choices inactive for this region/account.
                finish(null, true);
            }
        }, 4000);

        if (typeof googlefc.callbackQueue?.push === 'function') {
            googlefc.callbackQueue.push({
                CONSENT_API_READY: () => {
                    if (settled || activeTcfAttached) return;
                    if (typeof window.__tcfapi === 'function') {
                        attachTcfIfReady();
                    } else {
                        finish(null, true);
                    }
                }
            });
        }

        pollId = window.setInterval(() => {
            attachTcfIfReady();
        }, 150);
    });
}

function loadAdSenseScript() {
    const existingScript = document.getElementById(ADSENSE_SCRIPT_ID)
        || document.querySelector('script[src*="adsbygoogle.js"]');

    if (existingScript) {
        if (
            adsenseReady ||
            Array.isArray(window.adsbygoogle) ||
            typeof window.adsbygoogle?.push === 'function'
        ) {
            notifyAdSenseReady();
        } else {
            existingScript.addEventListener?.('load', notifyAdSenseReady, { once: true });
        }
        return;
    }

    const script = document.createElement('script');
    script.id = ADSENSE_SCRIPT_ID;
    script.async = true;
    script.src = ADSENSE_SCRIPT_URL;
    script.crossOrigin = 'anonymous';
    script.onload = () => {
        notifyAdSenseReady();
    };
    script.onerror = () => {
        console.error('[AdSense] Failed to load the AdSense script.');
    };
    document.head.appendChild(script);
}

export async function initializeAdSenseForContentPage(signal) {
    try {
        await loadFundingChoices();
    } catch (err) {
        console.warn('[AdSense] Funding Choices script unavailable; checking fallback consent state.', err);
    }
    const storageConsentGranted = await waitForTcfStorageConsent(signal);
    if (storageConsentGranted && !signal?.aborted) {
        loadAdSenseScript();
    }
    return storageConsentGranted;
}

export function teardownAdSenseInPlace() {
    adsenseReady = false;
    if (typeof document === 'undefined') return;
    const selectors = [
        `#${ADSENSE_SCRIPT_ID}`,
        'script[src*="adsbygoogle.js"]',
        '.adsbygoogle',
        '.google-auto-placed'
    ];
    for (const selector of selectors) {
        const nodes = document.querySelectorAll?.(selector) || [];
        for (const node of Array.from(nodes)) {
            node.remove?.();
        }
    }
}

export function __resetAdSenseConsentForTests() {
    fundingChoicesPromise = undefined;
    adsenseReady = false;
    readyListeners.clear();
}

export async function showGooglePrivacyChoices() {
    await loadFundingChoices();
    return new Promise((resolve, reject) => {
        const googlefc = ensureGoogleFcQueue();
        if (!googlefc || typeof googlefc.callbackQueue?.push !== 'function') {
            reject(new Error('Google privacy choices are unavailable.'));
            return;
        }

        const timeoutId = window.setTimeout(() => {
            reject(new Error('Timed out opening Google privacy choices.'));
        }, 15000);

        googlefc.callbackQueue.push({
            CONSENT_API_READY: () => {
                if (typeof googlefc.showRevocationMessage !== 'function') {
                    window.clearTimeout(timeoutId);
                    reject(new Error('Google privacy choices are not configured.'));
                    return;
                }

                window.clearTimeout(timeoutId);
                googlefc.showRevocationMessage();
                resolve();
            }
        });
    });
}

export { isAllowedContentPath };
