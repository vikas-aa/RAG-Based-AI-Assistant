'use client';

import { useEffect, useState } from 'react';
import { useChatStore } from '@/features/chat/store/chat-store';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useChatStore((state) => state.theme);
  const restoreTheme = useChatStore((state) => state.restoreTheme);
  const [isReady, setReady] = useState(false);

  useEffect(() => {
    restoreTheme();
    setReady(true);
  }, [restoreTheme]);

  useEffect(() => {
    if (!isReady) return;
    if (typeof window === 'undefined') return;
    const root = window.document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    window.localStorage.setItem('rag-theme', theme);
  }, [isReady, theme]);

  return <>{children}</>;
}
