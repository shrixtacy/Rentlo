'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from './primitives';

export interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: 'up' | 'left' | 'right' | 'scale';
}

export function ScrollReveal({
  children,
  className,
  delayMs = 0,
  direction = 'up',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hiddenClass =
    direction === 'left'
      ? '-translate-x-6 opacity-0'
      : direction === 'right'
        ? 'translate-x-6 opacity-0'
        : direction === 'scale'
          ? 'scale-[0.97] opacity-0'
          : 'translate-y-7 opacity-0';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={cn(
        'transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
        visible ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : hiddenClass,
        className,
      )}
    >
      {children}
    </div>
  );
}
