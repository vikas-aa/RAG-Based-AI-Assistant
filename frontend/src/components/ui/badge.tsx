'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

const variants = {
  default: 'inline-flex rounded-full border border-slate-700/80 bg-slate-900/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300',
  outline: 'inline-flex rounded-full border border-sky-400/40 bg-transparent px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-sky-300'
};

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: keyof typeof variants;
};

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return <span className={cn(variants[variant], className)} {...props} />;
}
