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
      className="premium-muted relative inline-flex h-10 w-[76px] items-center rounded-lg p-1 transition hover:border-zinc-300 dark:hover:border-white/20"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <motion.span
        className="absolute inset-y-1 w-8 rounded-md bg-white shadow-sm dark:bg-white/12"
        animate={{ x: isDark ? 34 : 0 }}
        transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
      />
      <span className={cn('relative z-10 flex h-8 w-8 items-center justify-center rounded-md', !isDark ? 'text-zinc-950' : 'text-zinc-500')}>
        <SunMedium className="h-4 w-4" />
      </span>
      <span className={cn('relative z-10 flex h-8 w-8 items-center justify-center rounded-md', isDark ? 'text-white' : 'text-zinc-500')}>
        <Moon className="h-4 w-4" />
      </span>
    </button>
  );
}
