'use client';

import { Database, FileText, RefreshCcw, UploadCloud } from 'lucide-react';
import { useDocuments } from '@/hooks/use-documents';
import { useChatStore } from '@/store/chat-store';
import { formatDateTime, formatFileSize } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function DocumentLibrary() {
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const { documents, isLoading, refreshDocuments } = useDocuments();

  return (
    <aside className="hidden min-h-0 border-l border-zinc-200 bg-white/50 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/50 xl:flex xl:flex-col">
      <div className="border-b border-zinc-200 p-4 dark:border-white/10">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
              <Database className="h-3.5 w-3.5" />
              Knowledge
            </div>
            <h2 className="mt-2 text-lg font-semibold text-zinc-950 dark:text-white">Document library</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={refreshDocuments} aria-label="Refresh documents">
            <RefreshCcw className="h-4 w-4" />
          </Button>
        </div>
        <Button variant="secondary" className="mt-4 w-full gap-2" onClick={() => setUploadOpen(true)}>
          <UploadCloud className="h-4 w-4" />
          Upload PDF
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : documents.length ? (
          <div className="space-y-3">
            {documents.map((document) => (
              <div
                key={document.document_id}
                className="rounded-lg border border-zinc-200 bg-white/80 p-3 text-sm shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-300">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-zinc-950 dark:text-white">{document.original_filename}</p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{formatDateTime(document.uploaded_at)}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge>{document.pages} pages</Badge>
                  <Badge>Indexed</Badge>
                  <Badge>{formatFileSize(document.size_bytes)}</Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 p-6 text-center dark:border-white/10">
            <FileText className="h-9 w-9 text-zinc-400" />
            <p className="mt-3 text-sm font-semibold text-zinc-950 dark:text-white">No PDFs indexed</p>
            <p className="mt-2 text-xs leading-5 text-zinc-500 dark:text-zinc-400">Upload a document to create the private knowledge base.</p>
            <Button variant="outline" className="mt-4 gap-2" onClick={() => setUploadOpen(true)}>
              <UploadCloud className="h-4 w-4" />
              Add PDF
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}
