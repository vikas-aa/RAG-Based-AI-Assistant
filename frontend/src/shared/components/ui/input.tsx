'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-lg border border-zinc-300 bg-white/88 px-3 py-2 text-sm text-zinc-950 shadow-sm backdrop-blur transition duration-200 placeholder:text-zinc-400 hover:border-zinc-400 focus:border-cyan-500 focus:outline-none focus:ring-4 focus:ring-cyan-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.055] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:hover:border-white/20',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
