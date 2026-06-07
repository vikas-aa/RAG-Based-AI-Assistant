'use client';

import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { ArrowRight, FilePlus, Send, BookOpen } from 'lucide-react';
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

interface ChatWindowProps {
  onOpenDocs: () => void;
}

export function ChatWindow({ onOpenDocs }: ChatWindowProps) {
  const [input, setInput] = useState('');
  const { sendMessage, isSending } = useChat();
  const { messages, isTyping, setUploadOpen } = useChatStore(
    (state) => ({
      messages: state.sessions.find((session) => session.id === state.activeSessionId)?.messages ?? [],
      isTyping: state.isTyping,
      setUploadOpen: state.setUploadOpen
    }),
    shallow
  );

  const scrollRef = useScrollToBottom(messages.length);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    await sendMessage(input.trim());
    setInput('');
  };

  const messageCount = useMemo(() => messages.length, [messages.length]);

  return (
    <div className="flex min-h-[70vh] flex-col gap-6">
      <div className="rounded-[2rem] border border-white/10 bg-slate-950/90 p-6 shadow-glow backdrop-blur-xl">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-sky-300/80">AI assistant</p>
            <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Ask anything from uploaded documents.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Upload a PDF, then ask follow-up questions. Your private RAG workspace returns answers backed by your indexed content.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={() => setUploadOpen(true)} className="gap-2">
              <FilePlus className="h-4 w-4" /> Upload PDF
            </Button>
            <Button variant="outline" onClick={onOpenDocs} className="hidden gap-2 lg:inline-flex">
              <BookOpen className="h-4 w-4" /> Document library
            </Button>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex min-h-[46vh] flex-1 flex-col gap-4 overflow-y-auto rounded-[2rem] border border-white/10 bg-slate-950/80 p-4 shadow-glow backdrop-blur-xl">
        {messageCount === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <motion.div key={message.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                <MessageBubble message={message} />
              </motion.div>
            ))}
            {isTyping && <TypingLoader />}
          </div>
        )}
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-4 shadow-glow backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <MessageInput
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            disabled={isSending}
            placeholder="Type your question here..."
            actionIcon={<Send className="h-4 w-4" />}
          />
          <div className="hidden gap-2 text-xs text-slate-500 sm:flex">
            <span>Streaming effect enabled.</span>
            <span className="inline-flex items-center gap-1">
              <ArrowRight className="h-3.5 w-3.5" /> Fast local backend
            </span>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
          <span className="block">Hit Enter to send, Shift + Enter for a new line.</span>
          <Button variant="ghost" size="sm" onClick={onOpenDocs} className="lg:hidden">
            <BookOpen className="h-4 w-4" /> Browse docs
          </Button>
        </div>
      </div>

      <UploadModal />
    </div>
  );
}
