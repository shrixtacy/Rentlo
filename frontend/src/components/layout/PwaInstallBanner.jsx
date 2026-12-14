import React, { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';

export default function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const isIos =
    typeof navigator !== 'undefined' &&
    /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true;
    if (isStandalone || sessionStorage.getItem('rentlo_pwa_dismissed')) return;

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    // Fallback popup so iOS / browsers without beforeinstallprompt still get an install prompt
    const timer = setTimeout(() => {
      setVisible(true);
    }, 1500);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      clearTimeout(timer);
    };
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    sessionStorage.setItem('rentlo_pwa_dismissed', '1');
    setVisible(false);
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      dismiss();
    } else {
      setShowHint((prev) => !prev);
    }
  };

  return (
    <div className="fixed bottom-20 sm:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 sm:max-w-sm rounded-[22px] bg-[#111311] p-4 text-white shadow-2xl border border-[#DBFA52]/30">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#DBFA52] text-[#111311]">
          <Smartphone size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-extrabold">Install Rentlo App</div>
          <div className="text-[11px] text-white/70">
            Add Rentlo to your home screen for quick access
          </div>
        </div>
        <button
          type="button"
          onClick={handleInstall}
          className="rounded-full bg-[#DBFA52] px-3.5 py-2 text-[11px] font-extrabold text-[#111311] cursor-pointer flex items-center gap-1 shrink-0 active:scale-95 transition-transform"
        >
          <Download size={12} /> Install
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install banner"
          className="text-white/60 hover:text-white cursor-pointer shrink-0 p-1"
        >
          <X size={15} />
        </button>
      </div>

      {showHint && (
        <div className="mt-2.5 rounded-xl bg-white/10 px-3 py-2 text-[11px] text-white/85 flex items-center gap-2">
          {isIos ? (
            <>
              <Share size={13} className="text-[#DBFA52] shrink-0" />
              <span>
                Tap <strong>Share</strong> in Safari, then choose{' '}
                <strong>Add to Home Screen</strong>.
              </span>
            </>
          ) : (
            <span>
              Open browser menu (<strong>⋮</strong>) and tap{' '}
              <strong>Install app</strong> / <strong>Add to Home screen</strong>.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
