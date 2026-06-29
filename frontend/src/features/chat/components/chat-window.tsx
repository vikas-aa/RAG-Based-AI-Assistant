'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Activity, BookOpen, FilePlus, MessageSquareText, Radio, Send, Sparkles } from 'lucide-react';
import { useChat } from '@/features/chat/hooks/use-chat';
import { useScrollToBottom } from '@/shared/hooks/use-scroll';
import { useChatStore } from '@/features/chat/store/chat-store';
import { MessageBubble } from '@/features/chat/components/message-bubble';
import { MessageInput } from '@/features/chat/components/message-input';
import { TypingLoader } from '@/features/chat/components/typing-loader';
import { UploadModal } from '@/features/chat/components/upload-modal';
import { EmptyState } from '@/features/chat/components/empty-state';
import { Button } from '@/shared/components/ui/button';
import { shallow } from 'zustand/shallow';
import { fadeUp, springTransition, staggerContainer } from '@/shared/lib/motion';

interface ChatWindowProps {
  onOpenDocs: () => void;
}

export function ChatWindow({ onOpenDocs }: ChatWindowProps) {
  const [input, setInput] = useState('');
  const { sendMessage, isSending } = useChat();
  const reduceMotion = useReducedMotion();
  const { messages, isTyping, documentsCount, setUploadOpen } = useChatStore(
    (state) => ({
      messages: state.sessions.find((session) => session.id === state.activeSessionId)?.messages ?? [],
      isTyping: state.isTyping,
      documentsCount: state.documents.length,
      setUploadOpen: state.setUploadOpen
    }),
    shallow
  );

  const latestMessageLength = messages[messages.length - 1]?.content.length ?? 0;
  const scrollRef = useScrollToBottom(`${messages.length}:${latestMessageLength}`);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    await sendMessage(input.trim());
    setInput('');
  };

  const messageCount = useMemo(() => messages.length, [messages.length]);
  const metrics = [
    { label: 'Messages', value: messageCount, icon: MessageSquareText },
    { label: 'Indexed PDFs', value: documentsCount, icon: BookOpen },
    { label: 'Status', value: isTyping ? 'Generating' : 'Ready', icon: Activity }
  ];

  return (
    <motion.div
      className="flex h-full min-h-[calc(100dvh-89px)] flex-col gap-3"
      variants={staggerContainer}
      initial={reduceMotion ? false : 'hidden'}
      animate="visible"
    >
      <motion.section
        variants={fadeUp}
        transition={reduceMotion ? { duration: 0 } : springTransition}
        className="premium-panel overflow-hidden rounded-xl p-4 sm:p-5"
      >
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <div className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" />
              AI workspace
            </div>
            <h1 className="text-balance mt-3 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
              Ask with evidence, keep the flow
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Private retrieval, clear citations, and fast follow-up context in one focused workspace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => setUploadOpen(true)} className="gap-2">
              <FilePlus className="h-4 w-4" /> Upload PDF
            </Button>
            <Button variant="outline" onClick={onOpenDocs} className="gap-2 xl:hidden">
              <BookOpen className="h-4 w-4" /> Document library
            </Button>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <motion.div
                key={metric.label}
                variants={fadeUp}
                transition={reduceMotion ? { duration: 0 } : springTransition}
                className="premium-muted rounded-lg p-3 transition duration-200 hover:border-cyan-400/40 hover:bg-white/70 dark:hover:bg-white/[0.075]"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" />
                    {metric.label}
                  </span>
                  {metric.label === 'Status' ? <span className="status-dot" /> : null}
                </div>
                <p className="mt-1 text-lg font-semibold text-zinc-950 dark:text-white">{metric.value}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      <motion.section
        ref={scrollRef}
        variants={fadeUp}
        transition={reduceMotion ? { duration: 0 } : springTransition}
        className="premium-panel scrollbar-soft flex min-h-[360px] flex-1 flex-col gap-4 overflow-y-auto rounded-xl p-3 sm:p-4"
        aria-live="polite"
      >
        {messageCount === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                variants={fadeUp}
                initial={reduceMotion ? false : 'hidden'}
                animate="visible"
                transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: 'easeOut' }}
              >
                <MessageBubble message={message} />
              </motion.div>
            ))}
            {isTyping && <TypingLoader />}
          </div>
        )}
      </motion.section>

      <motion.section
        variants={fadeUp}
        transition={reduceMotion ? { duration: 0 } : springTransition}
        className="premium-panel rounded-xl p-3 sm:p-4"
      >
        <div className="flex flex-col gap-3">
          <MessageInput
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            disabled={isSending}
            placeholder="Type your question here..."
            actionIcon={<Send className="h-4 w-4" />}
          />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-2">
            <Radio className="h-3.5 w-3.5" />
            {isTyping ? 'Live response active' : 'Context ready'}
          </span>
          <Button variant="ghost" size="sm" onClick={onOpenDocs} className="xl:hidden">
            <BookOpen className="h-4 w-4" /> Browse docs
          </Button>
        </div>
      </motion.section>

      <UploadModal />
    </motion.div>
  );
}
