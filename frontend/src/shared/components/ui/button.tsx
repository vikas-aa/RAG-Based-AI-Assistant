'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/shared/lib/utils';

const variants = {
  default:
    'premium-sheen inline-flex items-center justify-center rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 hover:shadow-panel active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-cyan-300 dark:text-zinc-950 dark:hover:bg-cyan-200',
  outline:
    'inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white/85 px-4 py-2.5 text-sm font-semibold text-zinc-900 shadow-sm backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:border-zinc-400 hover:bg-white hover:shadow-panel active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 dark:hover:bg-white/10',
  secondary:
    'premium-sheen inline-flex items-center justify-center rounded-lg border border-cyan-500/20 bg-cyan-50 px-4 py-2.5 text-sm font-semibold text-cyan-900 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-cyan-100 hover:shadow-panel active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-cyan-100 dark:hover:bg-cyan-300/15',
  ghost:
    'inline-flex items-center justify-center rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 transition duration-200 hover:-translate-y-0.5 hover:bg-zinc-100 hover:text-zinc-950 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white'
};

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: 'default' | 'sm' | 'icon';
  asChild?: boolean;
};

export function Button({ className, variant = 'default', size = 'default', asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      className={cn(
        variants[variant],
        'will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-cyan-300 dark:focus-visible:ring-offset-zinc-950',
        size === 'icon' ? 'h-11 w-11 p-0' : '',
        size === 'sm' ? 'px-3 py-2 text-xs' : '',
        className
      )}
      {...props}
    />
  );
}
