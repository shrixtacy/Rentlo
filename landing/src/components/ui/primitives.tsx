import React from 'react';

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center rounded-full font-semibold transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] disabled:opacity-50 disabled:pointer-events-none';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[var(--accent)] text-[var(--accent-ink)] hover:brightness-95 border border-[#1B2200]/15 shadow-xs',
    secondary:
      'bg-[var(--bg-surface)] text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--bg-muted)]',
    ghost: 'bg-transparent text-[var(--ink)] hover:bg-[var(--bg-muted)]',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-9 px-4 text-[13px]',
    md: 'h-10 px-5 text-[14px]',
    lg: 'h-12 px-6 text-[15px]',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-[24px] border border-[var(--line)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-raised)] ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
