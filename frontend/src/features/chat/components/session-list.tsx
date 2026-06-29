'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { MessageSquarePlus, MoreHorizontal, Search, Trash2, X } from 'lucide-react';
import { useChatStore } from '@/features/chat/store/chat-store';
import { cn, formatDateTime } from '@/shared/lib/utils';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { shallow } from 'zustand/shallow';
import { fadeUp, springTransition, staggerContainer } from '@/shared/lib/motion';

interface SessionListProps {
  isMobileOpen?: boolean;
  onClose?: () => void;
}

export function SessionList({ isMobileOpen = false, onClose }: SessionListProps) {
  const [query, setQuery] = useState('');
  const reduceMotion = useReducedMotion();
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
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 p-3 dark:border-white/10">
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

      <div className="scrollbar-soft min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <div className="mb-3 mt-3 px-1">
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

        <motion.div
          className="space-y-1"
          variants={staggerContainer}
          initial={reduceMotion ? false : 'hidden'}
          animate="visible"
        >
          {filteredSessions.map((session) => (
            <motion.div
              key={session.id}
              variants={fadeUp}
              transition={reduceMotion ? { duration: 0 } : springTransition}
              whileHover={reduceMotion ? undefined : { x: 2 }}
              className={cn(
                'group flex items-start gap-2 rounded-lg border transition duration-200',
                activeSessionId === session.id
                  ? 'border-cyan-500/30 bg-cyan-50 text-cyan-950 shadow-sm dark:border-cyan-300/25 dark:bg-cyan-300/10 dark:text-cyan-50'
                  : 'border-transparent text-zinc-700 hover:border-zinc-200 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:border-white/10 dark:hover:bg-white/10'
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
                  className="mr-2 mt-2 rounded-md p-1.5 opacity-0 transition hover:bg-zinc-200 group-hover:opacity-100 focus:opacity-100 dark:hover:bg-white/10"
                  onClick={(event) => {
                    event.stopPropagation();
                    deleteSession(session.id);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </motion.div>
          ))}
          {!filteredSessions.length ? (
            <p className="rounded-lg border border-dashed border-zinc-300 px-3 py-6 text-center text-sm text-zinc-500 dark:border-white/10 dark:text-zinc-400">
              No matching chats yet.
            </p>
          ) : null}
        </motion.div>
      </div>
    </>
  );

  return (
    <>
      <aside className="premium-panel hidden min-h-0 overflow-hidden rounded-xl lg:flex lg:flex-col">
        {renderContent()}
      </aside>

      <AnimatePresence>
        {isMobileOpen ? (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.18 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-zinc-950/55 backdrop-blur-sm"
              aria-label="Close chat history"
              onClick={onClose}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 flex w-[min(88vw,340px)] flex-col border-r border-zinc-200 bg-white shadow-2xl dark:border-white/10 dark:bg-zinc-950"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: 'easeOut' }}
            >
              {renderContent()}
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
