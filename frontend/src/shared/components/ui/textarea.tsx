'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/utils';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'input-surface min-h-[120px] w-full resize-none rounded-lg px-3 py-2 text-sm shadow-sm backdrop-blur transition duration-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';
