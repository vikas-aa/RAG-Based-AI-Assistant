'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/utils';

const variants = {
  default:
    'inline-flex items-center rounded-md border border-[var(--line)] bg-[var(--control-hover-bg)] px-2 py-0.5 text-xs font-medium text-[var(--muted-fg)]',
  outline:
    'inline-flex items-center rounded-md border border-[var(--line-strong)] bg-[var(--button-soft-bg)] px-2 py-0.5 text-xs font-medium text-[var(--button-soft-fg)]'
};

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: keyof typeof variants;
};

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return <span className={cn(variants[variant], className)} {...props} />;
}
