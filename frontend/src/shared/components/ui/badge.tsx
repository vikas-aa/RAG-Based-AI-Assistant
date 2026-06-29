'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/utils';

const variants = {
  default:
    'inline-flex items-center rounded-md border border-zinc-200 bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-white/10 dark:text-zinc-300',
  outline:
    'inline-flex items-center rounded-md border border-cyan-500/30 bg-cyan-50 px-2 py-0.5 text-xs font-medium text-cyan-800 dark:bg-cyan-300/10 dark:text-cyan-200'
};

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: keyof typeof variants;
};

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return <span className={cn(variants[variant], className)} {...props} />;
}
