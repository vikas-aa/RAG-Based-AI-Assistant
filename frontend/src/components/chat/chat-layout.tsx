'use client';

import { useState } from 'react';
import { ChatWindow } from '@/components/chat/chat-window';
import { SessionList } from '@/components/chat/session-list';
import { UploadModal } from '@/components/chat/upload-modal';
import { Navbar } from '@/components/common/navbar';

export default function ChatLayout() {
  const [isHistoryOpen, setHistoryOpen] = useState(false);

  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-app text-zinc-950 dark:text-zinc-100">
      <Navbar onMenuClick={() => setHistoryOpen(true)} />
      <main className="grid min-h-0 flex-1 lg:grid-cols-[292px_minmax(0,1fr)]">
        <SessionList isMobileOpen={isHistoryOpen} onClose={() => setHistoryOpen(false)} />
        <ChatWindow />
      </main>
      <UploadModal />
    </div>
  );
}
