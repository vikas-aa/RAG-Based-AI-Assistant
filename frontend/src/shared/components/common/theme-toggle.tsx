'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Moon, SunMedium } from 'lucide-react';
import { useChatStore } from '@/features/chat/store/chat-store';
import { cn } from '@/shared/lib/utils';

export function ThemeToggle() {
  const theme = useChatStore((state) => state.theme);
  const toggleTheme = useChatStore((state) => state.toggleTheme);
  const isDark = theme === 'dark';
  const reduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="relative inline-flex h-10 w-[76px] items-center rounded-xl border border-[var(--line)] bg-[var(--control-bg)] p-1 text-[var(--muted-fg)] shadow-sm transition hover:bg-[var(--control-hover-bg)] hover:text-[var(--app-fg)]"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <motion.span
        className="absolute inset-y-1 w-8 rounded-lg bg-[var(--button-bg)] shadow-sm"
        animate={{ x: isDark ? 34 : 0 }}
        transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
      />
      <span className={cn('relative z-10 flex h-8 w-8 items-center justify-center rounded-md', !isDark ? 'text-[var(--button-fg)]' : 'text-[var(--muted-fg)]')}>
        <SunMedium className="h-4 w-4" />
      </span>
      <span className={cn('relative z-10 flex h-8 w-8 items-center justify-center rounded-md', isDark ? 'text-[var(--button-fg)]' : 'text-[var(--muted-fg)]')}>
        <Moon className="h-4 w-4" />
      </span>
    </button>
  );
}
