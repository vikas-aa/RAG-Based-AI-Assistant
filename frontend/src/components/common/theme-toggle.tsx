'use client';

import { Moon, SunMedium } from 'lucide-react';
import { useChatStore } from '@/store/chat-store';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const theme = useChatStore((state) => state.theme);
  const toggleTheme = useChatStore((state) => state.toggleTheme);

  return (
    <Button variant="ghost" onClick={toggleTheme} className="h-11 w-11 rounded-2xl border border-white/10 p-0 text-slate-100 hover:bg-slate-800/80">
      {theme === 'dark' ? <SunMedium className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
}
