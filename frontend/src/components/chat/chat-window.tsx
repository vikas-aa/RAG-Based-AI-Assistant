'use client';

import { motion } from 'framer-motion';
import { FilePlus2, RotateCcw, SendHorizonal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/chat/empty-state';
import { MessageBubble } from '@/components/chat/message-bubble';
import { MessageInput } from '@/components/chat/message-input';
import { Button } from '@/components/ui/button';
import { useChat } from '@/hooks/use-chat';
import { useScrollToBottom } from '@/hooks/use-scroll';
import { useChatStore } from '@/store/chat-store';

export function ChatWindow() {
  const [input, setInput] = useState('');
  const { sendMessage, regenerateMessage, isSending } = useChat();
  const sessions = useChatStore((state) => state.sessions);
  const activeSessionId = useChatStore((state) => state.activeSessionId);
  const resetActiveSession = useChatStore((state) => state.resetActiveSession);
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const activeSession = sessions.find((session) => session.id === activeSessionId) ?? sessions[0];
  const messages = activeSession?.messages ?? [];
  const lastAssistantId = [...messages].reverse().find((message) => message.role === 'assistant')?.id;
  const scrollDependency = useMemo(() => messages.map((message) => `${message.id}:${message.content.length}`).join('|'), [messages]);
  const scrollRef = useScrollToBottom(scrollDependency);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    const nextMessage = input.trim();
    setInput('');
    await sendMessage(nextMessage);
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-white/40 dark:bg-zinc-950/20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white/70 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/70 sm:px-6">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-zinc-950 dark:text-white sm:text-lg">{activeSession?.title ?? 'New chat'}</h1>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{messages.length ? `${messages.length} messages` : 'Ready when you are'}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={() => setUploadOpen(true)}>
            <FilePlus2 className="h-4 w-4" />
            <span className="hidden sm:inline">Upload</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={resetActiveSession} disabled={isSending} aria-label="Reset current chat" title="Reset current chat">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 scroll-smooth overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="mx-auto flex max-w-4xl flex-col gap-5 pb-3">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
              >
                <MessageBubble
                  message={message}
                  canRegenerate={message.role === 'assistant' && message.id === lastAssistantId && !message.isStreaming}
                  isSending={isSending}
                  onRegenerate={regenerateMessage}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-zinc-200 bg-white/90 px-4 py-4 shadow-[0_-18px_50px_rgba(24,24,27,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/90 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <MessageInput
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            disabled={isSending}
            placeholder="Message RAG Studio..."
            onUpload={() => setUploadOpen(true)}
            actionIcon={<SendHorizonal className="h-5 w-5" />}
          />
        </div>
      </div>
    </section>
  );
}
