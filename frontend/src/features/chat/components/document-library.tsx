'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { AlertCircle, Database, FileText, RefreshCcw, Search, UploadCloud, X } from 'lucide-react';
import { useDocuments } from '@/features/chat/hooks/use-documents';
import { useChatStore } from '@/features/chat/store/chat-store';
import { formatDateTime, formatFileSize } from '@/shared/lib/utils';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { fadeUp, springTransition, staggerContainer } from '@/shared/lib/motion';

interface DocumentLibraryProps {
  isMobileOpen?: boolean;
  onClose?: () => void;
}

export function DocumentLibrary({ isMobileOpen = false, onClose }: DocumentLibraryProps) {
  const [query, setQuery] = useState('');
  const reduceMotion = useReducedMotion();
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const { documents, isLoading, error, refreshDocuments } = useDocuments();
  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return documents;
    return documents.filter((document) => document.original_filename.toLowerCase().includes(normalizedQuery));
  }, [documents, query]);

  const content = (
    <div className="premium-panel flex h-full min-h-0 flex-col rounded-xl p-3">
      <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-white/10">
        <div>
          <div className="eyebrow">
            <Database className="h-3.5 w-3.5" />
            Library
          </div>
          <p className="mt-2 text-lg font-semibold text-zinc-950 dark:text-white">Knowledge base</p>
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
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search documents"
            className="h-11 pl-9"
            aria-label="Filter documents"
          />
        </div>
      </div>

      <div className="scrollbar-soft mt-4 min-h-0 flex-1 overflow-y-auto pr-1" aria-busy={isLoading}>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 rounded-lg border border-rose-500/20 bg-rose-50 p-4 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : filteredDocuments.length ? (
          <motion.div
            className="space-y-3 pb-4"
            variants={staggerContainer}
            initial={reduceMotion ? false : 'hidden'}
            animate="visible"
          >
            {filteredDocuments.map((document) => (
              <motion.div
                key={document.document_id}
                variants={fadeUp}
                transition={reduceMotion ? { duration: 0 } : springTransition}
                whileHover={reduceMotion ? undefined : { y: -3 }}
                className="premium-card rounded-lg p-3 text-sm transition hover:border-cyan-400/50"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-300/10 dark:text-amber-200">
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
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-zinc-300 p-6 text-center text-zinc-500 dark:border-white/15 dark:text-zinc-400">
            <FileText className="h-10 w-10" />
            <p className="text-sm font-semibold text-zinc-950 dark:text-white">{documents.length ? 'No matching PDFs' : 'No PDFs indexed yet'}</p>
            <p className="max-w-xs text-sm leading-6">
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
      <aside className="hidden min-h-0 xl:block">{content}</aside>

      <AnimatePresence>
        {isMobileOpen ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-stretch bg-zinc-950/55 backdrop-blur-sm"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.18 }}
          >
            <button type="button" className="absolute inset-0" aria-label="Close document library" onClick={onClose} />
            <motion.aside
              className="relative ml-auto flex w-[min(92vw,430px)] flex-col p-3"
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: 'easeOut' }}
            >
              <div className="premium-panel flex items-center justify-between rounded-xl p-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">Document library</p>
                  <p className="mt-1 text-sm font-semibold text-zinc-950 dark:text-white">Private knowledge</p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-3 min-h-0 flex-1">{content}</div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
