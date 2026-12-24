import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import {
    ADSENSE_CLIENT_ID,
    isAllowedContentPath,
    onAdSenseReady
} from '../services/adsenseConsent';

/**
 * Dedicated inline Google AdSense Display Ad slot.
 *
 * - Renders nothing (0px) unless a numeric AdSense Ad Unit Slot ID is passed
 *   via `slotId` or configured via `VITE_ADSENSE_BANNER_SLOT`.
 * - Only mounts on eligible public content routes and respects admin `adsEnabled`.
 * - Collapses to 0px height until AdSense marks the `<ins>` as `data-ad-status="filled"`.
 */
export default function AdSenseBannerSlot({
    slotId,
    format = 'auto',
    className = ''
}) {
    const location = useLocation();
    const { settings, loading } = useSettings();
    const insRef = useRef(null);
    const pushedRef = useRef(false);
    const [sdkReady, setSdkReady] = useState(false);
    const [adStatus, setAdStatus] = useState('unfilled');

    const resolvedSlotId = String(slotId || import.meta.env?.VITE_ADSENSE_BANNER_SLOT || '').trim();
    const hasValidSlotId = /^\d+$/.test(resolvedSlotId);
    const isEligibleRoute = isAllowedContentPath(location.pathname);
    const adsEnabled = !loading && settings?.adsEnabled !== false;
    const isActive = adsEnabled && isEligibleRoute && hasValidSlotId;

    useEffect(() => {
        if (!isActive) return undefined;
        const unsubscribe = onAdSenseReady(() => {
            setSdkReady(true);
        });
        return unsubscribe;
    }, [isActive]);

    useEffect(() => {
        pushedRef.current = false;
        setAdStatus('unfilled');
    }, [location.pathname, resolvedSlotId]);

    useEffect(() => {
        if (!isActive || !sdkReady) return undefined;
        const insEl = insRef.current;
        if (!insEl) return undefined;

        const updateStatus = () => {
            const status = insEl.getAttribute('data-ad-status');
            if (status === 'filled') {
                setAdStatus('filled');
            } else if (status === 'unfilled') {
                setAdStatus('unfilled');
            }
        };

        updateStatus();

        let observer;
        if (typeof MutationObserver !== 'undefined') {
            observer = new MutationObserver(updateStatus);
            observer.observe(insEl, { attributes: true, attributeFilter: ['data-ad-status'] });
        }

        if (!pushedRef.current) {
            pushedRef.current = true;
            try {
                (window.adsbygoogle = window.adsbygoogle || []).push({});
            } catch (err) {
                console.warn('[AdSense] Unable to push display slot:', err);
            }
        }

        return () => {
            observer?.disconnect();
        };
    }, [isActive, sdkReady, location.pathname, resolvedSlotId]);

    if (!isActive || !sdkReady) {
        return null;
    }

    const isFilled = adStatus === 'filled';

    return (
        <aside
            data-adsense-slot={resolvedSlotId}
            aria-label="Sponsored advertisement"
            className={isFilled ? `w-full my-4 ${className}`.trim() : 'h-0 overflow-hidden m-0 p-0 border-0'}
        >
            <div className={isFilled ? 'rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] px-3 py-2 shadow-xs' : ''}>
                {isFilled && (
                    <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[var(--card-border)]/60">
                        <div className="inline-flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[var(--muted-bg)] text-[var(--foreground-secondary)] border border-[var(--card-border)]">
                                AD
                            </span>
                            <span className="text-[10px] font-medium text-[var(--foreground-muted)]">
                                Sponsored
                            </span>
                        </div>
                    </div>
                )}
                <ins
                    key={`${location.pathname}-${resolvedSlotId}`}
                    ref={insRef}
                    className="adsbygoogle"
                    style={{ display: 'block' }}
                    data-ad-client={ADSENSE_CLIENT_ID}
                    data-ad-slot={resolvedSlotId}
                    data-ad-format={format}
                    data-full-width-responsive="true"
                />
            </div>
        </aside>
    );
}
