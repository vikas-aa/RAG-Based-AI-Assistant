'use client';

import { useMemo, useState } from 'react';
import { FileText, MessageSquarePlus } from 'lucide-react';
import { shallow } from 'zustand/shallow';
import { useChat } from '@/features/chat/hooks/use-chat';
import { useSessionCleanup } from '@/features/chat/hooks/use-session-cleanup';
import { useScrollToBottom } from '@/shared/hooks/use-scroll';
import { useChatStore } from '@/features/chat/store/chat-store';
import { MessageBubble } from '@/features/chat/components/message-bubble';
import { MessageInput } from '@/features/chat/components/message-input';
import { UploadModal } from '@/features/chat/components/upload-modal';
import { EmptyState } from '@/features/chat/components/empty-state';
import { Button } from '@/shared/components/ui/button';
import { formatFileSize } from '@/shared/lib/utils';

export function ChatWindow() {
  const [input, setInput] = useState('');
  const { sendMessage, isSending } = useChat();
  const { cleanupCurrentSession } = useSessionCleanup();
  const { messages, documents, setUploadOpen, resetActiveSession } = useChatStore(
    (state) => ({
      messages: state.sessions.find((session) => session.id === state.activeSessionId)?.messages ?? [],
      documents: state.documents,
      setUploadOpen: state.setUploadOpen,
      resetActiveSession: state.resetActiveSession
    }),
    shallow
  );

  const latestMessageLength = messages[messages.length - 1]?.content.length ?? 0;
  const scrollRef = useScrollToBottom(`${messages.length}:${latestMessageLength}`);
  const hasMessages = messages.length > 0;

  const documentLabel = useMemo(() => {
    if (documents.length === 0) return null;
    if (documents.length === 1) return documents[0].original_filename;
    return `${documents.length} documents attached`;
  }, [documents]);

  const handleSubmit = async () => {
    if (!input.trim() || isSending) return;
    const nextMessage = input.trim();
    setInput('');
    await sendMessage(nextMessage);
  };

  const handleNewChat = async () => {
    try {
      await cleanupCurrentSession();
    } catch {
      // Cleanup is also covered by backend TTL; local reset should still happen.
    } finally {
      resetActiveSession();
      setInput('');
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-73px)] w-full max-w-5xl flex-col">
      <div className="flex items-center justify-end px-1 pb-3 pt-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleNewChat}
          disabled={isSending}
          className="gap-2 rounded-full border border-transparent app-muted hover:border-[var(--line)] hover:bg-[var(--control-hover-bg)] hover:text-[var(--app-fg)]"
        >
          <MessageSquarePlus className="h-4 w-4" />
          New chat
        </Button>
      </div>

      <section ref={scrollRef} className="scrollbar-soft min-h-0 flex-1 overflow-y-auto px-2 pb-5 pt-2 sm:px-1" aria-live="polite">
        {hasMessages ? (
          <div className="space-y-5">
            {messages.map((message) => (
              <div key={message.id} className="message-virtualized">
                <MessageBubble message={message} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </section>

      <div className="sticky bottom-0 bg-[linear-gradient(180deg,transparent,var(--app-bg)_24%)] px-2 pb-4 pt-3 sm:px-1">
        {documentLabel ? (
          <div className="mx-auto mb-2 flex max-w-3xl flex-wrap items-center gap-2">
            {documents.map((document) => (
              <span
                key={document.document_id}
                className="document-chip inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                title={document.original_filename}
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span className="max-w-[220px] truncate">{document.original_filename}</span>
                <span className="app-muted">{formatFileSize(document.size_bytes)}</span>
              </span>
            ))}
          </div>
        ) : null}

        <div className="mx-auto max-w-3xl">
          <MessageInput
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            onAttach={() => setUploadOpen(true)}
            disabled={isSending}
            placeholder={documents.length ? 'Ask about the document, or anything else...' : 'Ask anything, or attach a document...'}
          />
        </div>
      </div>

      <UploadModal />
    </div>
  );
}
