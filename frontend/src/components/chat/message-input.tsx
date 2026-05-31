'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { Paperclip } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onUpload: () => void;
  disabled?: boolean;
  placeholder?: string;
  actionIcon: ReactNode;
}

export function MessageInput({ value, onChange, onSubmit, onUpload, disabled, placeholder, actionIcon }: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = '0px';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [value]);

  return (
    <div className="flex items-end gap-2 rounded-lg border border-zinc-200 bg-white p-2 shadow-sm transition focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10 dark:border-white/10 dark:bg-zinc-900/80">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-10 w-10 shrink-0 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
        onClick={onUpload}
        disabled={disabled}
        aria-label="Upload PDF"
        title="Upload PDF"
      >
        <Paperclip className="h-4 w-4" />
      </Button>
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            onSubmit();
          }
        }}
        rows={1}
        placeholder={placeholder}
        disabled={disabled}
        aria-label="Message"
        className="max-h-40 min-h-[44px] flex-1 border-0 bg-transparent px-1 py-2.5 shadow-none ring-0 focus:border-transparent focus:ring-0 dark:bg-transparent"
      />
      <Button
        type="button"
        onClick={onSubmit}
        disabled={disabled || !value.trim()}
        size="icon"
        className={cn('h-10 w-10 shrink-0', disabled ? 'opacity-70' : '')}
        aria-label="Send message"
        title="Send message"
      >
        {actionIcon}
      </Button>
    </div>
  );
}
