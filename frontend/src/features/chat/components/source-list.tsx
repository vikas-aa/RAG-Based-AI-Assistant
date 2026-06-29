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
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
        <FileText className="h-3.5 w-3.5" />
        Sources
      </div>
      <div className="grid gap-2">
        {sources.map((source, index) => (
          <div
            key={`${source.chunk_id}-${index}`}
            className="premium-muted rounded-lg p-3 text-xs text-zinc-700 transition duration-200 hover:-translate-y-0.5 hover:border-cyan-400/50 dark:text-zinc-300"
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline">[{index + 1}]</Badge>
              <span className="min-w-0 max-w-full truncate font-semibold text-zinc-900 dark:text-zinc-100">{source.document_name}</span>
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
