'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/shared/components/common/theme-toggle';
import { NAV_ITEMS } from '@/shared/config';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

interface NavbarProps {
  onOpenSidebar?: () => void;
}

export function Navbar({ onOpenSidebar }: NavbarProps) {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/78 backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-950/72">
      <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-3 px-3 py-2.5 sm:px-4 lg:px-5">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenSidebar} aria-label="Open navigation">
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/" className="flex items-center gap-3 text-zinc-950 dark:text-white">
            <div className="premium-sheen flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-950 text-cyan-300 shadow-sm dark:bg-cyan-300 dark:text-zinc-950">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-5">RAG Studio</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Private AI workspace</p>
            </div>
          </Link>
        </div>

        <div className="premium-muted hidden items-center gap-1 rounded-lg p-1 sm:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white',
                pathname === item.href || (item.href === '/chat' && pathname === '/')
                  ? 'bg-white text-zinc-950 shadow-sm dark:bg-white/10 dark:text-white'
                  : 'hover:bg-white/60 dark:hover:bg-white/[0.06]'
              )}
            >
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
