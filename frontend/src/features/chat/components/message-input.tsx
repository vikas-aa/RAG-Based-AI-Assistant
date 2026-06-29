'use client';

import { type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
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
  const canSubmit = value.trim().length > 0 && !disabled;

  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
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
          'max-h-40 min-h-[76px] px-4 py-3 leading-6',
          disabled ? 'opacity-80' : ''
        )}
      />
      <Button onClick={onSubmit} disabled={!canSubmit} className={cn('h-12 min-w-28 gap-2 text-sm', disabled ? 'opacity-70' : '')}>
        {disabled ? <Loader2 className="h-4 w-4 animate-spin" /> : actionIcon}
        <span>Send</span>
      </Button>
    </div>
  );
}
