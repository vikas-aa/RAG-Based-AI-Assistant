'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { AppShell } from '@/shared/components/common/app-shell';
import { DocumentLibrary } from '@/features/chat/components/document-library';
import { ChatWindow } from '@/features/chat/components/chat-window';
import { SessionList } from '@/features/chat/components/session-list';

export default function ChatLayout() {
  const [isSessionDrawerOpen, setSessionDrawerOpen] = useState(false);
  const [isDocumentDrawerOpen, setDocumentDrawerOpen] = useState(false);

  return (
    <AppShell onOpenSidebar={() => setSessionDrawerOpen(true)}>
      <div className="grid min-h-[calc(100vh-88px)] gap-4 lg:grid-cols-[300px_minmax(0,1fr)_380px]">
        <SessionList isMobileOpen={isSessionDrawerOpen} onClose={() => setSessionDrawerOpen(false)} />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="min-w-0 p-0 sm:p-2"
        >
          <ChatWindow onOpenDocs={() => setDocumentDrawerOpen(true)} />
        </motion.div>

        <DocumentLibrary isMobileOpen={isDocumentDrawerOpen} onClose={() => setDocumentDrawerOpen(false)} />
      </div>
    </AppShell>
  );
}
