'use client';

import Link from 'next/link';
import { FileText, MessageSquare, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useChatStore } from '@/store/chat-store';

export function Sidebar() {
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);

  return (
    <aside className="hidden w-80 shrink-0 flex-col gap-6 rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl xl:flex">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-sky-300/80">Workspace</p>
        <h2 className="text-2xl font-semibold text-white">Query center</h2>
        <p className="text-sm leading-6 text-slate-400">
          Keep your AI sessions organized, upload PDF sources and ask live questions with retrieval context.
        </p>
      </div>

      <div className="space-y-3 rounded-3xl border border-slate-800/80 bg-slate-900/80 p-4">
        <Link href="/chat" className="flex items-center justify-between rounded-2xl border border-slate-700/70 bg-slate-950/70 px-4 py-3 text-sm text-slate-50 transition hover:bg-slate-900">
          <span className="flex items-center gap-3"><MessageSquare className="h-4 w-4" /> Chat session</span>
          <span className="text-slate-400">Live</span>
        </Link>
        <Button variant="secondary" className="w-full" onClick={() => setUploadOpen(true)}>
          <UploadCloud className="mr-2 h-4 w-4" /> Upload PDF
        </Button>
      </div>

      <div className="space-y-2 rounded-3xl border border-slate-800/80 bg-slate-900/70 p-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400">
          <FileText className="h-4 w-4" /> Document tools
        </div>
        <p className="text-sm text-slate-300">Smart PDF embedding, chunk-aware retrieval, and fast content search with a modern interface.</p>
      </div>
    </aside>
  );
}
