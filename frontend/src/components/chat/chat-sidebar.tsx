'use client';

import { useMemo } from 'react';
import { Clock3, FileText, Sparkles, UploadCloud } from 'lucide-react';
import { useChat } from '@/hooks/use-chat';
import { useChatStore } from '@/store/chat-store';
import { QUICK_PROMPTS } from '@/constants';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export function ChatSidebar() {
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const messages = useChatStore((state) => state.messages);
  const { sendMessage, isSending } = useChat();

  const summary = useMemo(() => {
    if (!messages.length) return 'Start a conversation to see a smart summary here.';
    return `You have ${messages.length} messages in this session.`;
  }, [messages.length]);

  return (
    <div className="mt-6 rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-sky-300/80">Session status</p>
          <h2 className="mt-2 text-xl font-semibold text-white">Conversation insights</h2>
        </div>
        <Badge variant="outline">Active</Badge>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-400">{summary}</p>

      <Separator className="my-6" />

      <div className="space-y-3">
        {QUICK_PROMPTS.map((prompt) => (
          <Button
            key={prompt}
            variant="ghost"
            className="w-full justify-start px-4 py-3 text-left text-sm text-slate-200"
            onClick={() => sendMessage(prompt)}
            disabled={isSending}
          >
            <Sparkles className="mr-3 h-4 w-4 text-sky-300" />
            {prompt}
          </Button>
        ))}
      </div>

      <Separator className="my-6" />

      <div className="space-y-4 rounded-3xl border border-slate-800/80 bg-slate-900/80 p-4">
        <div className="flex items-center gap-3 text-slate-200">
          <UploadCloud className="h-4 w-4 text-sky-400" />
          <p className="text-sm">Upload new PDFs to refresh your knowledge base.</p>
        </div>
        <div className="flex items-center gap-3 text-slate-300">
          <Clock3 className="h-4 w-4 text-slate-400" />
          <p className="text-sm">History stays until you refresh, and the UI remains responsive on mobile.</p>
        </div>
      </div>
    </div>
  );
}
