import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { MONETAG_ZONE_ID } from '../services/monetagService';
import { isAllowedContentPath } from '../services/adsenseConsent';
import AdSenseBannerSlot from './AdSenseBannerSlot';

/**
 * Dedicated, zero-CLS ad container for Monetag and optional inline AdSense placements.
 *
 * - Unmounts completely when Admin disables Advertisements (settings.adsEnabled === false).
 * - Collapses cleanly to 0px height when only floating In-Page Push (Skillful tag) is active.
 * - Automatically expands into a Hangbug-themed "AD · Sponsored" card if any inline creative
 *   or iframe is injected inside #monetag-slot-<slot>.
 * - On eligible public AdSense content routes, also mounts <AdSenseBannerSlot /> (0px no-op
 *   unless a numeric AdSense slot ID or VITE_ADSENSE_BANNER_SLOT is configured).
 */
export default function MonetagAdSpace({
    slot,
    zoneId = MONETAG_ZONE_ID,
    format = 'in-page-push',
    adsenseSlotId,
    className = ''
}) {
    const location = useLocation();
    const { settings, loading } = useSettings();
    const slotContainerRef = useRef(null);
    const [hasInlineCreative, setHasInlineCreative] = useState(false);

    const adsEnabled = !loading && settings?.adsEnabled !== false;
    const allowAdSenseSlot = isAllowedContentPath(location.pathname);

    useEffect(() => {
        if (!adsEnabled) return undefined;
        const container = slotContainerRef.current;
        if (!container) return undefined;

        const checkCreative = () => {
            setHasInlineCreative(container.childElementCount > 0);
        };

        checkCreative();

        if (typeof MutationObserver === 'undefined') return undefined;
        const observer = new MutationObserver(checkCreative);
        observer.observe(container, { childList: true, subtree: false });

        return () => observer.disconnect();
    }, [adsEnabled]);

    if (!adsEnabled) {
        return null;
    }

    return (
        <>
            {allowAdSenseSlot && (
                <AdSenseBannerSlot slotId={adsenseSlotId} className={className} />
            )}
            <aside
                data-monetag-slot={slot}
                data-monetag-zone={zoneId}
                data-monetag-format={format}
                aria-label="Sponsored advertisement"
                className={hasInlineCreative ? `w-full my-4 ${className}`.trim() : 'h-0 overflow-hidden m-0 p-0 border-0'}
            >
                <div className={hasInlineCreative ? 'rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] px-3 py-2 shadow-xs' : ''}>
                    {hasInlineCreative && (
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
                    <div
                        id={`monetag-slot-${slot}`}
                        ref={slotContainerRef}
                        className="w-full flex items-center justify-center overflow-hidden"
                    />
                </div>
            </aside>
        </>
    );
}
