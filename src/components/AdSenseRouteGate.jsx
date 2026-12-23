import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { initializeAdSenseForContentPage, isAllowedContentPath } from '../services/adsenseConsent';
import { useSettings } from '../context/SettingsContext';

export default function AdSenseRouteGate() {
    const location = useLocation();
    const { settings, loading } = useSettings();
    const previousPathWasEligible = useRef(isAllowedContentPath(location.pathname));

    useLayoutEffect(() => {
        const isEligiblePath = isAllowedContentPath(location.pathname);
        if (previousPathWasEligible.current && !isEligiblePath) {
            window.location.assign(`${location.pathname}${location.search}${location.hash}`);
            return;
        }

        previousPathWasEligible.current = isEligiblePath;
        if (!isEligiblePath) return undefined;
        if (loading || settings?.adsEnabled === false) return undefined;

        const controller = new AbortController();
        const contentRoot = document.getElementById('root') || document.body;
        const initializeIfPublished = () => {
            if (
                controller.signal.aborted ||
                !document.querySelector('[data-adsense-content="published"]')
            ) {
                return false;
            }

            initializeAdSenseForContentPage(controller.signal).catch(error => {
                if (error.name !== 'AbortError' && !controller.signal.aborted) {
                    console.error('[AdSense] Ads were not initialized because consent could not be verified.', error);
                }
            });
            return true;
        };

        const observer = new MutationObserver(() => {
            if (initializeIfPublished()) {
                observer.disconnect();
            }
        });
        if (!initializeIfPublished()) {
            observer.observe(contentRoot, { childList: true, subtree: true });
        }

        return () => {
            observer.disconnect();
            controller.abort();
        };
    }, [location.hash, location.pathname, location.search, loading, settings?.adsEnabled]);

    return null;
}
