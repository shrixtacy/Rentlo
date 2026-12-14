'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Smartphone, X } from 'lucide-react';
import { Button } from './ui/primitives';

export function InstallAppButton({ appUrl }: { appUrl: string }) {
  const [mounted, setMounted] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    setMounted(true);
    const dismissed = sessionStorage.getItem('rentlo_install_dismissed');
    if (!dismissed) {
      const timer = setTimeout(() => setShowBanner(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setShowBanner(false);
      return;
    }
    setShowModal(true);
  };

  const dismissBanner = () => {
    setShowBanner(false);
    sessionStorage.setItem('rentlo_install_dismissed', '1');
  };

  const overlays = (
    <>
      {/* True Viewport Bottom Pop-up Banner */}
      {showBanner && !showModal && (
        <div className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 z-[9999] sm:w-[380px] rounded-[22px] bg-[#0F3D1E] p-4 text-[#F2F3F0] shadow-2xl border border-[#D6F26B]/30">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D6F26B] text-[#0F3D1E]">
                <Smartphone size={18} />
              </span>
              <div>
                <div className="text-[14px] font-bold">Install Rentlo App</div>
                <div className="text-[12px] text-white/75">
                  Add Rentlo PWA to your Android, iPhone, or Desktop.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissBanner}
              className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Dismiss install popup"
            >
              <X size={14} />
            </button>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleInstall}
              className="flex-1 rounded-full bg-[#D6F26B] py-2 text-[12px] font-bold text-[#0F3D1E] cursor-pointer hover:brightness-95"
            >
              Install Now
            </button>
            <a
              href={`${appUrl}/register`}
              className="flex-1 rounded-full bg-white/10 py-2 text-center text-[12px] font-semibold text-white hover:bg-white/20"
            >
              Open Web App
            </a>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-[24px] sm:rounded-[24px] bg-[var(--bg-surface)] p-6 text-[var(--ink)] shadow-2xl border border-[var(--line)]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0F3D1E] px-3 py-1 text-[11px] font-bold text-[#D6F26B]">
                <Smartphone size={13} /> Install Rentlo PWA
              </span>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="h-8 w-8 rounded-full bg-[var(--bg-muted)] flex items-center justify-center cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <h3 className="mt-4 text-[22px] font-bold">Install on Android, iPhone &amp; Desktop</h3>
            <p className="mt-1 text-[13px] text-[var(--ink-2)]">
              Open the Rentlo Progressive Web App to install it directly on your home screen:
            </p>
            <div className="mt-4 flex flex-col gap-2.5 text-[13px]">
              <div className="rounded-[14px] bg-[var(--bg-muted)] p-3">
                <strong>Android / Chrome / Edge:</strong> Open the Web App below, tap the browser
                menu (⋮) or install icon in the address bar, and choose <strong>Install app</strong>.
              </div>
              <div className="rounded-[14px] bg-[var(--bg-muted)] p-3">
                <strong>iPhone / Safari:</strong> Open the Web App below, tap{' '}
                <strong>Share</strong>, and select <strong>Add to Home Screen</strong>.
              </div>
            </div>
            <div className="mt-5 flex gap-2.5">
              <a href={`${appUrl}/register`} className="flex-1">
                <Button className="w-full">Open App &amp; Install →</Button>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      <Button size="lg" variant="secondary" onClick={handleInstall} className="gap-2">
        <Download size={16} />
        Install App
      </Button>
      {mounted ? createPortal(overlays, document.body) : null}
    </>
  );
}
