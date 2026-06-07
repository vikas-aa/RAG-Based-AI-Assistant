'use client';

import { FileText } from 'lucide-react';
import { SourceCitation } from '@/features/chat/types/chat.types';
import { Badge } from '@/shared/components/ui/badge';

interface SourceListProps {
  sources?: SourceCitation[];
}

export function SourceList({ sources = [] }: SourceListProps) {
  if (!sources.length) return null;

  return (
    <div className="mt-4 space-y-2">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
        <FileText className="h-3.5 w-3.5" />
        Sources
      </div>
      <div className="grid gap-2">
        {sources.map((source, index) => (
          <div
            key={`${source.chunk_id}-${index}`}
            className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300"
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline">[{index + 1}]</Badge>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">{source.document_name}</span>
              {source.page_number ? <span>Page {source.page_number}</span> : null}
              {typeof source.score === 'number' ? <span>{Math.round(source.score * 100)}% match</span> : null}
            </div>
            <p className="line-clamp-3 leading-5">{source.excerpt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

