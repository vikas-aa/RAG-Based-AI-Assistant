'use client';

import { FilePlus2, Sparkles } from 'lucide-react';
import { QUICK_PROMPTS } from '@/shared/config';
import { useChat } from '@/features/chat/hooks/use-chat';
import { useChatStore } from '@/features/chat/store/chat-store';
import { Button } from '@/shared/components/ui/button';

export function EmptyState() {
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const { sendMessage, isSending } = useChat();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10">
      <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-300">
        <Sparkles className="h-5 w-5" />
      </div>
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">What can I help with?</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        Ask naturally, or bring in PDFs when you want answers backed by your own material.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="secondary" className="gap-2" onClick={() => setUploadOpen(true)}>
          <FilePlus2 className="h-4 w-4" />
          Upload PDF
        </Button>
      </div>
      <div className="mt-8 grid gap-2 sm:grid-cols-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isSending}
            onClick={() => sendMessage(prompt)}
            className="rounded-lg border border-zinc-200 bg-white/70 p-4 text-left text-sm leading-6 text-zinc-700 transition hover:border-teal-400 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:bg-teal-500/10"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
