'use client';

import Link from 'next/link';
import { FilePlus2, Menu, MessageSquarePlus, PanelsTopLeft, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { Button } from '@/components/ui/button';
import { useChatStore } from '@/store/chat-store';

interface NavbarProps {
  onMenuClick?: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const createSession = useChatStore((state) => state.createSession);
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const isTyping = useChatStore((state) => state.isTyping);

  return (
    <nav className="z-40 border-b border-zinc-200 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/90">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick} aria-label="Open chat history">
            <Menu className="h-4 w-4" />
          </Button>
          <Link href="/" className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">RAG Studio</p>
            <p className="hidden text-xs text-zinc-500 dark:text-zinc-400 sm:block">Private AI workspace</p>
          </div>
          </Link>
        </div>

        <div className="hidden items-center gap-2 rounded-lg border border-zinc-200 bg-white/70 px-3 py-2 text-xs text-zinc-600 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 md:flex">
          <PanelsTopLeft className="h-3.5 w-3.5 text-teal-600 dark:text-teal-300" />
          Private AI workspace
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={createSession} disabled={isTyping} aria-label="Create new chat" title="New chat">
            <MessageSquarePlus className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={() => setUploadOpen(true)}>
            <FilePlus2 className="h-4 w-4" />
            <span className="hidden sm:inline">Upload</span>
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
