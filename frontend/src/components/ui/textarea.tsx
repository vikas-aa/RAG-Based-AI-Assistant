'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'min-h-[120px] w-full rounded-3xl border border-slate-700/80 bg-slate-950/90 px-4 py-3 text-sm text-slate-100 transition placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';
