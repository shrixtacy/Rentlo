import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

export default function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!visible) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  };

  return (
    <div className="fixed top-4 right-4 z-50 max-w-xs rounded-[20px] bg-[#111311] p-3.5 text-white shadow-2xl border border-[#DBFA52]/30 flex items-center gap-3">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DBFA52] text-[#111311]">
        <Smartphone size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[12px] font-bold">Install Rentlo App</div>
        <div className="text-[10px] text-white/70">Install PWA for fast access</div>
      </div>
      <button
        type="button"
        onClick={handleInstall}
        className="rounded-full bg-[#DBFA52] px-3 py-1.5 text-[11px] font-extrabold text-[#111311] cursor-pointer flex items-center gap-1"
      >
        <Download size={12} /> Install
      </button>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="text-white/60 hover:text-white cursor-pointer"
      >
        <X size={14} />
      </button>
    </div>
  );
}
