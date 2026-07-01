'use client';

import { FileUp, MessageCircle } from 'lucide-react';
import { QUICK_PROMPTS } from '@/shared/config';
import { useChat } from '@/features/chat/hooks/use-chat';
import { useChatStore } from '@/features/chat/store/chat-store';
import { Button } from '@/shared/components/ui/button';

export function EmptyState() {
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const { sendMessage, isSending } = useChat();

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-3 py-10">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--button-bg)] text-[var(--button-fg)] shadow-[0_16px_44px_rgba(15,23,42,0.14)]">
          <MessageCircle className="h-5 w-5" />
        </div>
        <h1 className="app-text text-3xl font-semibold tracking-normal sm:text-4xl">Hello</h1>
        <p className="app-muted mt-3 text-base leading-7">Upload your document or ask me anything.</p>
        <div className="app-muted mt-5 flex flex-wrap items-center justify-center gap-2 text-sm font-medium">
          <span className="rounded-full border border-[var(--line)] bg-[var(--control-bg)] px-2.5 py-1">PDF</span>
          <span className="rounded-full border border-[var(--line)] bg-[var(--control-bg)] px-2.5 py-1">DOCX</span>
          <span className="rounded-full border border-[var(--line)] bg-[var(--control-bg)] px-2.5 py-1">TXT</span>
        </div>
        <Button className="mt-7 gap-2 rounded-full px-5" onClick={() => setUploadOpen(true)}>
          <FileUp className="h-4 w-4" />
          Upload document
        </Button>
      </div>

      <div className="mt-10 grid gap-2 sm:grid-cols-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isSending}
            onClick={() => sendMessage(prompt)}
            className="prompt-card rounded-2xl px-4 py-3 text-left text-sm leading-6 transition disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--app-bg)]"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
