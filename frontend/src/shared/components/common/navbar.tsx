'use client';

import Link from 'next/link';
import { Menu, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/shared/components/common/theme-toggle';
import { NAV_ITEMS } from '@/shared/config';
import { Button } from '@/shared/components/ui/button';

interface NavbarProps {
  onOpenSidebar?: () => void;
}

export function Navbar({ onOpenSidebar }: NavbarProps) {
  return (
    <nav className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenSidebar} aria-label="Open navigation">
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/" className="flex items-center gap-3 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-violet-500 to-fuchsia-500 text-slate-950 shadow-glow">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">RAG Studio</p>
              <p className="text-xs text-slate-400">Private AI workspace</p>
            </div>
          </Link>
        </div>

        <div className="hidden items-center gap-6 sm:flex">
          {NAV_ITEMS.map((item) => (
            <Link key={item.label} href={item.href} className="text-sm text-slate-300 transition hover:text-white">
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
