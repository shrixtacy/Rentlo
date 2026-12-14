import { useEffect, useRef } from 'react';

/**
 * Keeps a page's data live without manual refreshes:
 * - Runs immediately on mount (if enabled)
 * - Silently re-fetches on tab visibility change, window focus, and network reconnect
 * - Polls at `intervalMs` while the tab is visible
 */
export function useLiveSync(syncFn, { intervalMs = 6000, enabled = true, deps = [] } = {}) {
  const fnRef = useRef(syncFn);
  fnRef.current = syncFn;

  useEffect(() => {
    if (!enabled) return;

    const trigger = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      fnRef.current?.();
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
  }, [enabled, intervalMs, ...deps]);
}

export default useLiveSync;
