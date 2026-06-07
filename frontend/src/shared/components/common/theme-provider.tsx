'use client';

import { useEffect } from 'react';
import { useChatStore } from '@/features/chat/store/chat-store';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useChatStore((state) => state.theme);
  const restoreTheme = useChatStore((state) => state.restoreTheme);

  useEffect(() => {
    restoreTheme();
  }, [restoreTheme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = window.document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    window.localStorage.setItem('rag-theme', theme);
  }, [theme]);

  return <>{children}</>;
}
