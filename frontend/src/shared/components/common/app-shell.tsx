'use client';

import { ReactNode } from 'react';
import { Navbar } from '@/shared/components/common/navbar';

interface AppShellProps {
  children: ReactNode;
  onOpenSidebar?: () => void;
}

export function AppShell({ children, onOpenSidebar }: AppShellProps) {
  return (
    <div className="min-h-screen bg-app text-zinc-950 dark:text-zinc-100">
      <Navbar onOpenSidebar={onOpenSidebar} />
      <main className="mx-auto min-h-[calc(100dvh-73px)] max-w-[1680px] px-3 pb-4 pt-3 sm:px-4 lg:px-5">
        {children}
      </main>
    </div>
  );
}
