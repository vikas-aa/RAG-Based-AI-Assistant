'use client';

import { useMemo, useState } from 'react';
import { MessageSquarePlus, MoreHorizontal, Search, Trash2, X } from 'lucide-react';
import { useChatStore } from '@/features/chat/store/chat-store';
import { cn, formatDateTime } from '@/shared/lib/utils';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { shallow } from 'zustand/shallow';

interface SessionListProps {
  isMobileOpen?: boolean;
  onClose?: () => void;
}

export function SessionList({ isMobileOpen = false, onClose }: SessionListProps) {
  const [query, setQuery] = useState('');
  const { sessions, activeSessionId, createSession, setActiveSession, deleteSession, isTyping } = useChatStore(
    (state) => ({
      sessions: state.sessions,
      activeSessionId: state.activeSessionId,
      createSession: state.createSession,
      setActiveSession: state.setActiveSession,
      deleteSession: state.deleteSession,
      isTyping: state.isTyping
    }),
    shallow
  );

  const handleCreateSession = () => {
    createSession();
    onClose?.();
  };

  const handleSelectSession = (sessionId: string) => {
    setActiveSession(sessionId);
    onClose?.();
  };

  const filteredSessions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return sessions;
    return sessions.filter((session) => session.title.toLowerCase().includes(normalizedQuery));
  }, [query, sessions]);

  const renderContent = () => (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-white/10">
        <Button className="flex-1 gap-2" onClick={handleCreateSession} disabled={isTyping}>
          <MessageSquarePlus className="h-4 w-4" />
          New chat
        </Button>
        {onClose ? (
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onClose} aria-label="Close chat history">
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <div className="mb-4 mt-4 px-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search chats"
              className="h-10 pl-9"
              aria-label="Search chats"
            />
          </div>
        </div>

        <div className="space-y-1">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              className={cn(
                'group flex items-start gap-2 rounded-3xl transition duration-200',
                activeSessionId === session.id
                  ? 'bg-slate-950 text-white shadow-sm dark:bg-white dark:text-slate-950'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10'
              )}
            >
              <button type="button" onClick={() => handleSelectSession(session.id)} className="flex min-w-0 flex-1 items-start gap-3 px-3 py-3 text-left">
                <MoreHorizontal className="mt-1 h-4 w-4 shrink-0 opacity-70" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{session.title}</span>
                  <span className="mt-1 block text-xs opacity-70">{formatDateTime(session.updatedAt)}</span>
                </span>
              </button>
              {sessions.length > 1 ? (
                <button
                  type="button"
                  aria-label={`Delete ${session.title}`}
                  className="mr-2 mt-2 rounded-md p-1.5 opacity-0 transition hover:bg-slate-200 group-hover:opacity-100 focus:opacity-100 dark:hover:bg-white/10"
                  onClick={(event) => {
                    event.stopPropagation();
                    deleteSession(session.id);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          ))}
          {!filteredSessions.length ? (
            <p className="px-3 py-6 text-sm text-slate-500 dark:text-slate-400">No matching chats yet.</p>
          ) : null}
        </div>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden min-h-0 border-r border-slate-200 bg-slate-50/80 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/80 lg:flex lg:flex-col">
        {renderContent()}
      </aside>

      {isMobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" aria-label="Close chat history" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col border-r border-slate-200 bg-slate-950 shadow-2xl dark:border-white/10">
            {renderContent()}
          </aside>
        </div>
      ) : null}
    </>
  );
}
