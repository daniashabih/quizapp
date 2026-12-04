const PUBLISHER_ID = 'pub-2412757543318629';
const FUNDING_CHOICES_SCRIPT_ID = 'google-funding-choices';
const ADSENSE_SCRIPT_ID = 'google-adsense';
const FUNDING_CHOICES_SCRIPT_URL = `https://fundingchoicesmessages.google.com/i/${PUBLISHER_ID}?ers=1`;
const ADSENSE_SCRIPT_URL = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2412757543318629';

const isAllowedContentPath = (pathname = '') =>
    pathname === '/blog' ||
    pathname === '/questions' ||
    /^\/(blog|questions)\/[^/]+$/.test(pathname);

let fundingChoicesPromise;

function loadFundingChoices() {
    if (fundingChoicesPromise) return fundingChoicesPromise;

    window.googlefc = window.googlefc || {};
    window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];

    fundingChoicesPromise = new Promise((resolve, reject) => {
        const existingScript = document.getElementById(FUNDING_CHOICES_SCRIPT_ID);
        if (existingScript) {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.id = FUNDING_CHOICES_SCRIPT_ID;
        script.async = true;
        script.src = FUNDING_CHOICES_SCRIPT_URL;
        script.onload = resolve;
        script.onerror = () => reject(new Error('Google Funding Choices failed to load.'));
        document.head.appendChild(script);
    }).catch(error => {
        fundingChoicesPromise = null;
        throw error;
    });

    return fundingChoicesPromise;
}

function waitForTcfStorageConsent(signal) {
    return new Promise((resolve, reject) => {
        const googlefc = window.googlefc;
        if (!googlefc || !Array.isArray(googlefc.callbackQueue)) {
            reject(new Error('Google consent messaging is unavailable.'));
            return;
        }

        let listenerId;
        let settled = false;
        let timeoutId;
        const finish = (error, consent = false) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timeoutId);
            signal?.removeEventListener('abort', handleAbort);
            if (listenerId !== undefined && typeof window.__tcfapi === 'function') {
                window.__tcfapi('removeEventListener', 2, () => {}, listenerId);
            }
            if (error) reject(error);
            else resolve(consent);
        };
        const handleAbort = () => finish(new DOMException('Consent check cancelled.', 'AbortError'));

        if (signal?.aborted) {
            handleAbort();
            return;
        }

        signal?.addEventListener('abort', handleAbort, { once: true });
        timeoutId = window.setTimeout(() => {
            finish(new Error('Timed out waiting for Google consent information.'));
        }, 15000);

        googlefc.callbackQueue.push({
            CONSENT_API_READY: () => {
                if (settled) return;
                if (typeof window.__tcfapi !== 'function') {
                    finish(new Error('The IAB TCF consent API is unavailable.'));
                    return;
                }

                window.__tcfapi('addEventListener', 2, (tcData, success) => {
                    if (settled) return;
                    listenerId = tcData?.listenerId;
                    if (!success || !tcData) {
                        finish(new Error('Unable to read IAB TCF consent information.'));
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
            }
        });
    });
}

function loadAdSenseScript() {
    if (document.getElementById(ADSENSE_SCRIPT_ID) || document.querySelector('script[src*="adsbygoogle.js"]')) {
        return;
    }

    const script = document.createElement('script');
    script.id = ADSENSE_SCRIPT_ID;
    script.async = true;
    script.src = ADSENSE_SCRIPT_URL;
    script.crossOrigin = 'anonymous';
    script.onerror = () => {
        console.error('[AdSense] Failed to load the AdSense script.');
    };
    document.head.appendChild(script);
}

export async function initializeAdSenseForContentPage(signal) {
    await loadFundingChoices();
    const storageConsentGranted = await waitForTcfStorageConsent(signal);
    if (storageConsentGranted && !signal?.aborted) {
        loadAdSenseScript();
    }
}

export async function showGooglePrivacyChoices() {
    await loadFundingChoices();
    return new Promise((resolve, reject) => {
        const googlefc = window.googlefc;
        if (!googlefc || !Array.isArray(googlefc.callbackQueue)) {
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
