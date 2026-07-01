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
    <nav className="app-navbar sticky top-0 z-40">
      <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-3 px-3 py-2.5 sm:px-4 lg:px-5">
        <div className="flex items-center gap-3">
          {onOpenSidebar ? (
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenSidebar} aria-label="Open navigation">
              <Menu className="h-5 w-5" />
            </Button>
          ) : null}
          <Link href="/" className="flex items-center gap-3">
            <div className="brand-mark premium-sheen flex h-10 w-10 items-center justify-center rounded-xl">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="app-text text-sm font-semibold leading-5">RAG Studio</p>
              <p className="app-muted text-xs">Private AI workspace</p>
            </div>
          </Link>
        </div>

        <div className="hidden items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--control-bg)] p-1 shadow-sm sm:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'rounded-lg px-3 py-1.5 text-sm font-semibold transition',
                pathname === item.href || (item.href === '/chat' && pathname === '/')
                  ? 'nav-pill-active'
                  : 'app-muted hover:bg-[var(--control-hover-bg)] hover:text-[var(--app-fg)]'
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
