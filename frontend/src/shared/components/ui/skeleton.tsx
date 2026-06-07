'use client';

import { cn } from '@/shared/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-zinc-200/80 dark:bg-white/10', className)} />;
}

