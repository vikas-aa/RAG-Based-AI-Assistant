'use client';

import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { ArrowRight, FilePlus, Send } from 'lucide-react';
import { useChat } from '@/features/chat/hooks/use-chat';
import { useScrollToBottom } from '@/shared/hooks/use-scroll';
import { useChatStore } from '@/features/chat/store/chat-store';
import { MessageBubble } from '@/features/chat/components/message-bubble';
import { MessageInput } from '@/features/chat/components/message-input';
import { TypingLoader } from '@/features/chat/components/typing-loader';
import { UploadModal } from '@/features/chat/components/upload-modal';
import { Button } from '@/shared/components/ui/button';

export function ChatWindow() {
  const [input, setInput] = useState('');
  const { sendMessage, isSending } = useChat();
  const messages = useChatStore((state) => state.sessions.find((session) => session.id === state.activeSessionId)?.messages ?? []);
  const isTyping = useChatStore((state) => state.isTyping);
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const scrollRef = useScrollToBottom(messages.length);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    await sendMessage(input.trim());
    setInput('');
  };

  const messageCount = useMemo(() => messages.length, [messages.length]);

  return (
    <div className="flex min-h-[70vh] flex-col gap-6">
      <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-sky-300/80">AI assistant</p>
            <h1 className="text-3xl font-semibold text-white sm:text-4xl">Ask anything from uploaded documents.</h1>
          </div>
          <Button variant="secondary" onClick={() => setUploadOpen(true)} className="inline-flex items-center gap-2">
            <FilePlus className="h-4 w-4" /> Upload PDF
          </Button>
        </div>
        <p className="mt-4 text-slate-400">Upload a PDF, then ask follow-up questions. The chat leverages your backend RAG setup for relevant answers.</p>
      </div>

      <div ref={scrollRef} className="flex min-h-[46vh] flex-1 flex-col gap-4 overflow-y-auto rounded-3xl border border-white/10 bg-slate-950/80 p-4 shadow-glow backdrop-blur-xl">
        {messageCount === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/80 p-12 text-center text-slate-400">
            <p className="text-lg font-semibold text-white">Welcome to your retrieval assistant</p>
            <p className="max-w-xl text-sm leading-6">Start by uploading a PDF or entering a question. Your local backend will respond with relevant insights from the document store.</p>
            <Button variant="outline" onClick={() => setUploadOpen(true)}>
              Upload your first PDF
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <motion.div key={message.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                <MessageBubble message={message} />
              </motion.div>
            ))}
            {isTyping && <TypingLoader />}
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-4 shadow-glow backdrop-blur-xl">
        <MessageInput
          value={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          disabled={isSending}
          placeholder="Type your question here..."
          actionIcon={<Send className="h-4 w-4" />}
        />
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>Streaming effect, loading states, and markdown-aware answers.</span>
          <span className="inline-flex items-center gap-1">
            <ArrowRight className="h-3.5 w-3.5" />
            Fast local backend endpoint
          </span>
        </div>
      </div>

      <UploadModal />
    </div>
  );
}
