'use client';

import { cn } from '@/shared/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton-shimmer rounded-lg bg-[var(--control-hover-bg)]', className)} />;
}
