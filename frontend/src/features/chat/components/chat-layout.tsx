'use client';

import { AppShell } from '@/shared/components/common/app-shell';
import { ChatWindow } from '@/features/chat/components/chat-window';

export default function ChatLayout() {
  return (
    <AppShell>
      <div className="min-h-[calc(100dvh-73px)]">
        <ChatWindow />
      </div>
    </AppShell>
  );
}
