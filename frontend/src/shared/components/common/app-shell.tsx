'use client';

import { ReactNode } from 'react';
import { Navbar } from '@/shared/components/common/navbar';

interface AppShellProps {
  children: ReactNode;
  onOpenSidebar?: () => void;
}

export function AppShell({ children, onOpenSidebar }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar onOpenSidebar={onOpenSidebar} />
      <main className="mx-auto min-h-[calc(100vh-88px)] max-w-[1680px] px-4 pb-8 pt-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
