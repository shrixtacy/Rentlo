import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export function DigitSwap({
  value,
  animationKey,
  direction = 'up',
  suffixLength = 0,
  className = '',
  glyphClassName = '',
  suffixClassName = '',
}) {
  const reduce = useReducedMotion();
  const str = String(value ?? '');
  const prefix = suffixLength > 0 ? str.slice(0, Math.max(0, str.length - suffixLength)) : str;
  const suffix = suffixLength > 0 ? str.slice(Math.max(0, str.length - suffixLength)) : '';
  const yOffset = direction === 'up' ? 8 : -8;

  return (
    <span className={`inline-flex overflow-hidden ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={animationKey || str}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: yOffset }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -yOffset }}
          transition={{ duration: 0.2 }}
          className="inline-flex"
        >
          <span className={glyphClassName}>{prefix}</span>
          {suffix ? <span className={suffixClassName}>{suffix}</span> : null}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
