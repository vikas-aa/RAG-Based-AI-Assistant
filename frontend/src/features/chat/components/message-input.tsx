'use client';

import { FormEvent, useEffect, useRef } from 'react';
import { Loader2, Paperclip, SendHorizontal } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/components/ui/button';
import { Textarea } from '@/shared/components/ui/textarea';

interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onAttach: () => void;
  disabled?: boolean;
  placeholder?: string;
}

export function MessageInput({ value, onChange, onSubmit, onAttach, disabled, placeholder }: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSubmit = value.trim().length > 0 && !disabled;

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = '0px';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [value]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSubmit) onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="chat-composer rounded-[1.6rem] p-2 backdrop-blur-xl"
    >
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            if (canSubmit) onSubmit();
          }
        }}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        className="max-h-[180px] min-h-[52px] border-0 bg-transparent px-3 py-3 text-[15px] leading-6 text-[var(--composer-fg)] shadow-none ring-0 placeholder:text-[var(--composer-placeholder)] hover:border-0 focus:border-0 focus:ring-0 dark:bg-transparent"
      />
      <div className="flex items-center justify-between gap-2 px-1 pb-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onAttach}
          disabled={disabled}
          title="Attach document"
          aria-label="Attach document"
          className="h-10 w-10 rounded-full app-muted hover:bg-[var(--control-hover-bg)] hover:text-[var(--app-fg)]"
        >
          <Paperclip className="h-4 w-4" />
        </Button>
        <Button
          type="submit"
          disabled={!canSubmit}
          title="Send message"
          aria-label="Send message"
          className={cn('h-10 w-10 rounded-full bg-[var(--button-bg)] p-0 text-[var(--button-fg)] hover:bg-[var(--button-hover-bg)]', disabled ? 'opacity-45' : '')}
        >
          {disabled ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizontal className="h-4 w-4" />}
        </Button>
      </div>
    </form>
  );
}
