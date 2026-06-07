'use client';

import { motion } from 'framer-motion';
import { DocumentLibrary } from '@/features/chat/components/document-library';
import { ChatWindow } from '@/features/chat/components/chat-window';
import { SessionList } from '@/features/chat/components/session-list';

export default function ChatLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_360px]">
      <SessionList />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="min-w-0 p-4 sm:p-6"
      >
        <ChatWindow />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        <DocumentLibrary />
      </motion.div>
    </div>
  );
}
