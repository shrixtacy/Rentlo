import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LETTERS = ['R', 'e', 'n', 't', 'l', 'o'];

export default function RentloPreloader() {
  const [visible, setVisible] = useState(() => !sessionStorage.getItem('rentlo_preloader_seen'));
  const [activeIdx, setActiveIdx] = useState(0);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!visible) return;

    const stepTimers = LETTERS.map((_, idx) =>
      setTimeout(() => setActiveIdx(idx), idx * 115)
    );

    const settleTimer = setTimeout(() => {
      setSettled(true);
    }, LETTERS.length * 115 + 40);

    const hideTimer = setTimeout(() => {
      sessionStorage.setItem('rentlo_preloader_seen', '1');
      setVisible(false);
    }, 1150);

    return () => {
      stepTimers.forEach(clearTimeout);
      clearTimeout(settleTimer);
      clearTimeout(hideTimer);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#111311] text-white select-none pointer-events-none"
        >
          <div className="relative flex items-baseline">
            {LETTERS.map((ch, idx) => (
              <div key={idx} className="relative inline-flex flex-col items-center">
                {!settled && activeIdx === idx && (
                  <motion.span
                    layoutId="rentlo-bounce-dot"
                    transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                    className="absolute -top-3.5 h-2.5 w-2.5 rounded-full bg-[#DBFA52] shadow-[0_0_14px_#DBFA52]"
                  />
                )}
                <motion.span
                  animate={{
                    y: !settled && activeIdx === idx ? -3 : 0,
                    color: !settled && activeIdx === idx ? '#DBFA52' : '#FFFFFF',
                  }}
                  transition={{ duration: 0.14 }}
                  className="text-[44px] sm:text-[52px] font-extrabold tracking-tight leading-none"
                >
                  {ch}
                </motion.span>
              </div>
            ))}

            {/* Final settled full stop beside 'o' */}
            <div className="relative ml-0.5 inline-flex items-baseline">
              {settled && (
                <motion.span
                  layoutId="rentlo-bounce-dot"
                  transition={{ type: 'spring', stiffness: 460, damping: 26 }}
                  className="inline-block h-3 w-3 rounded-full bg-[#DBFA52] shadow-[0_0_16px_#DBFA52]"
                />
              )}
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0.65, y: 0 }}
            transition={{ delay: 0.25, duration: 0.3 }}
            className="mt-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white/65"
          >
            Share Nearby
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
