import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import {
    activateMonetagInPagePush,
    deactivateMonetagInPagePush,
    isAllowedMonetagPath
} from '../services/monetagService';

export default function MonetagRouteGate() {
    const location = useLocation();
    const { settings, loading } = useSettings();

    useEffect(() => {
        if (loading) return undefined;

        const adsEnabled = settings?.adsEnabled !== false;
        const isEligible = adsEnabled && isAllowedMonetagPath(location.pathname);

        if (!isEligible) {
            deactivateMonetagInPagePush();
            return undefined;
        }

        const contentRoot = document.getElementById('root') || document.body;
        const activateIfSlotReady = () => {
            if (!document.querySelector('[data-monetag-slot]')) {
                return false;
            }
            activateMonetagInPagePush();
            return true;
        };

        if (activateIfSlotReady()) {
            return undefined;
        }

        const observer = new MutationObserver(() => {
            if (activateIfSlotReady()) {
                observer.disconnect();
            }
        });
        observer.observe(contentRoot, { childList: true, subtree: true });

        return () => {
            observer.disconnect();
        };
    }, [location.pathname, loading, settings?.adsEnabled]);

    return null;
}
