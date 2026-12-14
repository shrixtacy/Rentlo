import React from 'react';

export function SkeletonBox({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-[#111311]/10 ${className}`}
      aria-hidden="true"
    />
  );
}

export function CardGridSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-[22px] bg-white border border-[#111311]/8 p-4 shadow-card flex flex-col gap-3"
        >
          <div className="flex items-center gap-3">
            <SkeletonBox className="h-14 w-14 rounded-[14px] shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <SkeletonBox className="h-4 w-3/4 rounded-full" />
              <SkeletonBox className="h-3 w-1/2 rounded-full" />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#111311]/6">
            <SkeletonBox className="h-5 w-20 rounded-full" />
            <SkeletonBox className="h-7 w-24 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 4 }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-[22px] bg-white border border-[#111311]/8 p-4 shadow-card flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <SkeletonBox className="h-11 w-11 rounded-full shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <SkeletonBox className="h-4 w-2/3 rounded-full" />
              <SkeletonBox className="h-3 w-1/3 rounded-full" />
            </div>
          </div>
          <SkeletonBox className="h-7 w-16 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4">
      <SkeletonBox className="h-56 w-full rounded-[26px]" />
      <div className="rounded-[24px] bg-white border border-[#111311]/8 p-5 shadow-card flex flex-col gap-3">
        <SkeletonBox className="h-6 w-2/3 rounded-full" />
        <SkeletonBox className="h-4 w-1/2 rounded-full" />
        <SkeletonBox className="h-20 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1160px] px-4 py-6 flex flex-col gap-4">
      <SkeletonBox className="h-28 w-full rounded-[26px]" />
      <CardGridSkeleton count={4} />
    </div>
  );
}
