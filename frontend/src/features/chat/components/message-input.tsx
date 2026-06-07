'use client';

import { type ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/components/ui/button';
import { Textarea } from '@/shared/components/ui/textarea';

interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder?: string;
  actionIcon: ReactNode;
}

export function MessageInput({ value, onChange, onSubmit, disabled, placeholder, actionIcon }: MessageInputProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
      <Textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          'min-h-[120px] rounded-3xl border border-slate-700/80 bg-slate-950/90 px-4 py-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400/80 focus:outline-none',
          disabled ? 'opacity-80' : ''
        )}
      />
      <Button onClick={onSubmit} disabled={disabled} className={cn('min-h-[54px] rounded-3xl px-6 text-sm', disabled ? 'opacity-70' : '')}>
        <span className="inline-flex items-center gap-2">Send {actionIcon}</span>
      </Button>
    </div>
  );
}
