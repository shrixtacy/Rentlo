import React, { useEffect, useState, useCallback } from 'react';
import { Sparkles, ArrowRight, ArrowLeft, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const TOUR_STEPS = [
  {
    target: 'search-bar',
    title: 'Smart Search',
    description: 'Search cameras, speakers, tools, or filter categories right from the home bar.',
  },
  {
    target: 'ask-ai',
    title: 'Ask Rentlo AI',
    description: 'Planning a party, trip, or shoot? Tell Rentlo AI and it picks matching gear from neighbors.',
  },
  {
    target: 'host-item',
    title: 'Host Your Item',
    description: 'List idle gear in 5 quick steps with Gemini AI condition checks & earn daily or monthly.',
  },
  {
    target: 'scan-qr',
    title: 'QR Handover Scanner',
    description: 'Meet in person and scan the owner’s QR pass to confirm handover & start your rental timer.',
  },
  {
    target: 'leaderboard',
    title: 'Neighborhood Leaderboard',
    description: 'Discover top-rated lenders nearby—every verified handover & 4★+ review earns points.',
  },
  {
    target: 'live-map',
    title: 'Live Rentals & Hotspots Map',
    description: 'View available gear and active rentals around your real-time GPS location.',
  },
  {
    target: 'bottom-nav',
    title: 'Quick Navigation Bar',
    description: 'Switch smoothly between Home, Explore, Rentals, Chat, and Leaderboard anytime.',
  },
];

export default function OnboardingTutorial() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const storageKey = user?._id ? `rentlo_tutorial_done_${user._id}` : 'rentlo_tutorial_done_guest';

  // -1 = hidden, 0 = intro popup, 1..N = spotlight steps
  const [stepIndex, setStepIndex] = useState(-1);
  const [rect, setRect] = useState(null);

  useEffect(() => {
    if (!user?._id) return;
    const done = localStorage.getItem(storageKey);
    if (!done) {
      const timer = setTimeout(() => setStepIndex(0), 650);
      return () => clearTimeout(timer);
    }
  }, [user?._id, storageKey]);

  const activeSteps = TOUR_STEPS.filter((s) => {
    const el = document.querySelector(`[data-tour="${s.target}"]`);
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && el.getBoundingClientRect().width > 0;
  });

  const currentTourStep = stepIndex >= 1 ? activeSteps[stepIndex - 1] : null;

  const measureTarget = useCallback(() => {
    if (!currentTourStep) {
      setRect(null);
      return;
    }
    const el = document.querySelector(`[data-tour="${currentTourStep.target}"]`);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setRect({
      left: r.left - 6,
      top: r.top - 6,
      width: r.width + 12,
      height: r.height + 12,
      cx: r.left + r.width / 2,
      cy: r.top + r.height / 2,
    });
  }, [currentTourStep]);

  useEffect(() => {
    if (!currentTourStep) return;
    const el = document.querySelector(`[data-tour="${currentTourStep.target}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const t = setTimeout(measureTarget, 260);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget);
    };
  }, [currentTourStep, measureTarget]);

  const finishOrSkip = () => {
    localStorage.setItem(storageKey, '1');
    setStepIndex(-1);
  };

  if (stepIndex < 0) return null;

  const isDark = theme === 'dark';
  const cardStyle = isDark
    ? { backgroundColor: '#DBFA52', color: '#111311' }
    : { backgroundColor: '#111311', color: '#FFFFFF' };
  const primaryBtnStyle = isDark
    ? { backgroundColor: '#111311', color: '#DBFA52' }
    : { backgroundColor: '#DBFA52', color: '#111311' };
  const mutedColor = isDark ? 'rgba(17,19,17,0.72)' : 'rgba(255,255,255,0.75)';

  // Step 0: Welcome Intro Pop-up
  if (stepIndex === 0) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-[5px] px-4">
        <div
          style={cardStyle}
          className="relative w-full max-w-sm rounded-[28px] p-6 shadow-2xl border border-white/15"
        >
          <button
            type="button"
            onClick={finishOrSkip}
            aria-label="Skip tutorial"
            className="absolute top-4 right-4 opacity-70 hover:opacity-100 cursor-pointer p-1"
          >
            <X size={18} />
          </button>

          <span
            style={primaryBtnStyle}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider"
          >
            <Sparkles size={12} /> Welcome to Rentlo
          </span>

          <h2 className="mt-4 text-[22px] font-extrabold leading-tight">
            Quick 20-Second Tour
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: mutedColor }}>
            Let&apos;s walk through how to search gear, ask Rentlo AI, host items, scan QR passes, and track nearby rentals.
          </p>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={finishOrSkip}
              className="text-[12px] font-bold underline underline-offset-4 opacity-80 hover:opacity-100 cursor-pointer"
            >
              Skip All
            </button>
            <button
              type="button"
              onClick={() => setStepIndex(1)}
              style={primaryBtnStyle}
              className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-extrabold cursor-pointer active:scale-95 transition-transform"
            >
              Start Tour <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentTourStep) {
    finishOrSkip();
    return null;
  }

  const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 844;
  const showCardBelow = rect ? rect.top < vh * 0.52 : true;
  const cardTop = rect
    ? showCardBelow
      ? Math.min(vh - 230, rect.top + rect.height + 54)
      : Math.max(16, rect.top - 224)
    : vh / 2 - 100;

  // Dotted arrow endpoints from tooltip card toward spotlight center
  const arrowStartX = vw / 2;
  const arrowStartY = showCardBelow ? cardTop : cardTop + 178;
  const arrowEndX = rect ? rect.cx : vw / 2;
  const arrowEndY = rect ? (showCardBelow ? rect.top + rect.height + 6 : rect.top - 6) : vh / 2;

  const isLast = stepIndex >= activeSteps.length;

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      {/* Blurred & Dimmed Backdrop with Crisp Spotlight Cutout */}
      <svg className="fixed inset-0 w-full h-full pointer-events-auto" onClick={(e) => e.stopPropagation()}>
        <defs>
          <mask id="rentlo-tour-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {rect && (
              <rect
                x={rect.left}
                y={rect.top}
                width={rect.width}
                height={rect.height}
                rx="20"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(8, 10, 8, 0.72)"
          mask="url(#rentlo-tour-mask)"
          style={{ backdropFilter: 'blur(5px)', WebkitBackdropFilter: 'blur(5px)' }}
        />
        {rect && (
          <rect
            x={rect.left}
            y={rect.top}
            width={rect.width}
            height={rect.height}
            rx="20"
            fill="none"
            stroke="#DBFA52"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
        )}
      </svg>

      {/* Animated Dotted Pointer Arrow */}
      {rect && (
        <svg className="fixed inset-0 w-full h-full pointer-events-none">
          <defs>
            <marker
              id="rentlo-dot-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="4"
              refY="4"
              orient="auto"
            >
              <circle cx="4" cy="4" r="3.5" fill="#DBFA52" />
            </marker>
          </defs>
          <line
            x1={arrowStartX}
            y1={arrowStartY}
            x2={arrowEndX}
            y2={arrowEndY}
            stroke="#DBFA52"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="2 8"
            markerEnd="url(#rentlo-dot-arrow)"
          />
          <circle cx={arrowStartX} cy={arrowStartY} r="4" fill="#DBFA52" />
        </svg>
      )}

      {/* Tooltip Card */}
      <div
        style={{
          ...cardStyle,
          top: `${cardTop}px`,
        }}
        className="fixed left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-[360px] rounded-[24px] p-5 shadow-2xl border border-white/15 transition-all duration-200"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-75">
            Step {stepIndex} of {activeSteps.length}
          </span>
          <button
            type="button"
            onClick={finishOrSkip}
            className="text-[11px] font-extrabold underline underline-offset-4 opacity-80 hover:opacity-100 cursor-pointer"
          >
            Skip All
          </button>
        </div>

        <h3 className="mt-2 text-[17px] font-extrabold">{currentTourStep.title}</h3>
        <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: mutedColor }}>
          {currentTourStep.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setStepIndex((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-bold opacity-80 hover:opacity-100 cursor-pointer"
          >
            <ArrowLeft size={13} /> Back
          </button>
          <button
            type="button"
            onClick={() => (isLast ? finishOrSkip() : setStepIndex((s) => s + 1))}
            style={primaryBtnStyle}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-extrabold cursor-pointer active:scale-95 transition-transform"
          >
            {isLast ? 'Finish Tour' : 'Next'} <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
