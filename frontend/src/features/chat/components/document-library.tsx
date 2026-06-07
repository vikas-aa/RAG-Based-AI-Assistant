'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Database, FileText, RefreshCcw, UploadCloud, X } from 'lucide-react';
import { useDocuments } from '@/features/chat/hooks/use-documents';
import { useChatStore } from '@/features/chat/store/chat-store';
import { formatDateTime, formatFileSize } from '@/shared/lib/utils';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Skeleton } from '@/shared/components/ui/skeleton';

interface DocumentLibraryProps {
  isMobileOpen?: boolean;
  onClose?: () => void;
}

export function DocumentLibrary({ isMobileOpen = false, onClose }: DocumentLibraryProps) {
  const [query, setQuery] = useState('');
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const { documents, isLoading, error, refreshDocuments } = useDocuments();
  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return documents;
    return documents.filter((document) => document.original_filename.toLowerCase().includes(normalizedQuery));
  }, [documents, query]);

  const content = (
    <div className="flex min-h-0 flex-col rounded-[2rem] border border-white/10 bg-slate-950/90 p-4 shadow-glow backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
            <Database className="h-3.5 w-3.5" />
            Document library
          </div>
          <p className="mt-2 text-lg font-semibold text-white">Knowledge base</p>
        </div>
        <Button variant="ghost" size="icon" onClick={refreshDocuments} disabled={isLoading} aria-label="Refresh documents">
          <RefreshCcw className={isLoading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
        </Button>
      </div>

      <div className="mt-4 space-y-4">
        <Button variant="secondary" className="w-full gap-2" onClick={() => setUploadOpen(true)}>
          <UploadCloud className="h-4 w-4" />
          Upload PDF
        </Button>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search documents"
          className="h-11"
          aria-label="Filter documents"
        />
      </div>

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-100">
            {error}
          </div>
        ) : filteredDocuments.length ? (
          <div className="space-y-3 pb-4">
            {filteredDocuments.map((document) => (
              <div
                key={document.document_id}
                className="rounded-3xl border border-white/10 bg-slate-950/80 p-3 text-sm shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-300">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">{document.original_filename}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDateTime(document.uploaded_at)}</p>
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
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-slate-700/90 p-6 text-center text-slate-400">
            <FileText className="h-10 w-10" />
            <p className="text-sm font-semibold text-white">{documents.length ? 'No matching PDFs' : 'No PDFs indexed yet'}</p>
            <p className="max-w-xs text-sm leading-6 text-slate-400">
              {documents.length ? 'Try a different filter.' : 'Upload a document to build your private knowledge base.'}
            </p>
            <Button variant="outline" className="mt-3 gap-2" onClick={() => setUploadOpen(true)}>
              <UploadCloud className="h-4 w-4" />
              Add PDF
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden min-h-0 xl:block xl:min-h-[calc(100vh-88px)]">{content}</aside>

      <AnimatePresence>
        {isMobileOpen ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-stretch bg-slate-950/80 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button type="button" className="absolute inset-0" aria-label="Close document library" onClick={onClose} />
            <motion.aside
              className="relative mx-auto flex w-[min(92vw,420px)] flex-col p-4"
              initial={{ x: '-100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '-100%', opacity: 0 }}
            >
              <div className="flex items-center justify-between rounded-[2rem] border border-white/10 bg-slate-950/95 p-4 shadow-glow">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Document library</p>
                  <p className="mt-1 text-sm font-semibold text-white">Private knowledge</p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-4">{content}</div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
