'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/shared/lib/utils';

const variants = {
  default:
    'btn-primary premium-sheen inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-panel active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55',
  outline:
    'btn-outline inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:shadow-panel active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55',
  secondary:
    'btn-soft premium-sheen inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-panel active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70',
  ghost:
    'btn-ghost inline-flex items-center justify-center rounded-lg px-3 py-2.5 text-sm font-medium transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70'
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
        'will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--app-bg)]',
        size === 'icon' ? 'h-11 w-11 p-0' : '',
        size === 'sm' ? 'px-3 py-2 text-xs' : '',
        className
      )}
      {...props}
    />
  );
}
