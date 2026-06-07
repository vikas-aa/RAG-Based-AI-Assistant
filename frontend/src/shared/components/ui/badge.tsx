'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/utils';

const variants = {
  default: 'inline-flex rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-white/10 dark:text-zinc-300',
  outline: 'inline-flex rounded-full border border-teal-500/30 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 dark:bg-teal-500/10 dark:text-teal-200'
};

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: keyof typeof variants;
};

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return <span className={cn(variants[variant], className)} {...props} />;
}
