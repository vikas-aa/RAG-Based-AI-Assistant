'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

const variants = {
  default: 'inline-flex items-center justify-center rounded-3xl bg-sky-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50',
  outline: 'inline-flex items-center justify-center rounded-3xl border border-white/10 bg-transparent px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-sky-400/80 hover:text-white disabled:cursor-not-allowed disabled:opacity-50',
  secondary: 'inline-flex items-center justify-center rounded-3xl bg-slate-900/90 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70',
  ghost: 'inline-flex items-center justify-center rounded-3xl bg-slate-900/70 px-3 py-3 text-slate-100 transition hover:bg-slate-800/80 disabled:cursor-not-allowed disabled:opacity-70'
};

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: 'default' | 'icon';
  asChild?: boolean;
};

export function Button({ className, variant = 'default', size = 'default', asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      className={cn(variants[variant], size === 'icon' ? 'h-11 w-11 p-0' : '', className)}
      {...props}
    />
  );
}
