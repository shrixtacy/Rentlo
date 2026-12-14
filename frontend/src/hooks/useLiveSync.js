import { useEffect, useRef } from 'react';

/**
 * Keeps a page's data live without manual refreshes or overloading MongoDB:
 * - In-flight lock prevents overlapping requests on slow networks
 * - Cooldown prevents duplicate bursts on focus + visibilitychange
 * - Silently re-fetches on tab visibility, window focus, network reconnect, and visible-tab interval
 */
export function useLiveSync(
  syncFn,
  { intervalMs = 15000, minGapMs = 2000, enabled = true, deps = [] } = {}
) {
  const fnRef = useRef(syncFn);
  fnRef.current = syncFn;
  const inFlightRef = useRef(false);
  const lastRunRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const trigger = async () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      if (inFlightRef.current) return;
      const now = Date.now();
      if (now - lastRunRef.current < minGapMs) return;

      inFlightRef.current = true;
      lastRunRef.current = now;
      try {
        await fnRef.current?.();
      } finally {
        inFlightRef.current = false;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') trigger();
    };

    window.addEventListener('focus', trigger);
    window.addEventListener('online', trigger);
    document.addEventListener('visibilitychange', onVisibility);

    const timer = intervalMs > 0 ? setInterval(trigger, intervalMs) : null;

    return () => {
      window.removeEventListener('focus', trigger);
      window.removeEventListener('online', trigger);
      document.removeEventListener('visibilitychange', onVisibility);
      if (timer) clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, intervalMs, minGapMs, ...deps]);
}

export default useLiveSync;
