import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { initializeAdSenseForContentPage, isAllowedContentPath } from '../services/adsenseConsent';

export default function AdSenseRouteGate() {
    const location = useLocation();
    const previousPathWasEligible = useRef(isAllowedContentPath(location.pathname));

    useLayoutEffect(() => {
        const isEligiblePath = isAllowedContentPath(location.pathname);
        if (previousPathWasEligible.current && !isEligiblePath) {
            window.location.assign(`${location.pathname}${location.search}${location.hash}`);
            return;
        }

        previousPathWasEligible.current = isEligiblePath;
        if (!isEligiblePath) return undefined;

        const controller = new AbortController();
        initializeAdSenseForContentPage(controller.signal).catch(error => {
            if (error.name !== 'AbortError' && !controller.signal.aborted) {
                console.error('[AdSense] Ads were not initialized because consent could not be verified.', error);
            }
        });

        return () => {
            controller.abort();
        };
    }, [location.hash, location.pathname, location.search]);

    return null;
}
