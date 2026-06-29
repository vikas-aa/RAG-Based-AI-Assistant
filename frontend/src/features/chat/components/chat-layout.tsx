'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { AppShell } from '@/shared/components/common/app-shell';
import { DocumentLibrary } from '@/features/chat/components/document-library';
import { ChatWindow } from '@/features/chat/components/chat-window';
import { SessionList } from '@/features/chat/components/session-list';
import { fadeUp, springTransition } from '@/shared/lib/motion';

export default function ChatLayout() {
  const [isSessionDrawerOpen, setSessionDrawerOpen] = useState(false);
  const [isDocumentDrawerOpen, setDocumentDrawerOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <AppShell onOpenSidebar={() => setSessionDrawerOpen(true)}>
      <div className="grid min-h-[calc(100dvh-89px)] gap-3 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_340px] 2xl:grid-cols-[300px_minmax(0,1fr)_360px]">
        <SessionList isMobileOpen={isSessionDrawerOpen} onClose={() => setSessionDrawerOpen(false)} />

        <motion.div
          variants={fadeUp}
          initial={reduceMotion ? false : 'hidden'}
          animate="visible"
          transition={reduceMotion ? { duration: 0 } : springTransition}
          className="min-w-0"
        >
          <ChatWindow onOpenDocs={() => setDocumentDrawerOpen(true)} />
        </motion.div>

        <DocumentLibrary isMobileOpen={isDocumentDrawerOpen} onClose={() => setDocumentDrawerOpen(false)} />
      </div>
    </AppShell>
  );
}
