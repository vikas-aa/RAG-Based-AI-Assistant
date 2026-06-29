'use client';

import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, UploadCloud, X } from 'lucide-react';
import { useUpload } from '@/features/chat/hooks/use-upload';
import { useChatStore } from '@/features/chat/store/chat-store';
import { MAX_UPLOAD_MB } from '@/shared/config';
import { formatFileSize } from '@/shared/lib/utils';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

export function UploadModal() {
  const isOpen = useChatStore((state) => state.isUploadOpen);
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const { uploadFile, isUploading, progress, resetProgress } = useUpload();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetModal = () => {
    setFile(null);
    setError(null);
    resetProgress();
  };

  const handleOpenChange = (open: boolean) => {
    if (!open && !isUploading) resetModal();
    setUploadOpen(open);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null;
    event.target.value = '';
    setError(null);
    resetProgress();

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const isPdf = selectedFile.type === 'application/pdf' || selectedFile.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setFile(null);
      setError('Choose a PDF file to continue.');
      return;
    }

    if (selectedFile.size > MAX_UPLOAD_MB * 1024 * 1024) {
      setFile(null);
      setError(`PDFs can be up to ${MAX_UPLOAD_MB} MB.`);
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;
    const result = await uploadFile(file);
    if (result) {
      resetModal();
      setUploadOpen(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="premium-panel max-w-xl overflow-hidden rounded-xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Upload PDF</p>
            <h2 className="mt-2 text-xl font-semibold text-zinc-950 dark:text-white">Add knowledge from your documents</h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleOpenChange(false)}
            disabled={isUploading}
            aria-label="Close upload dialog"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="mt-6 space-y-5">
          <label className="premium-muted group flex min-h-[168px] cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border-dashed p-6 text-center text-zinc-500 transition hover:-translate-y-0.5 hover:border-cyan-500 hover:bg-cyan-50/60 dark:text-zinc-400 dark:hover:border-cyan-300/70 dark:hover:bg-cyan-300/10">
            <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700 transition group-hover:scale-105 dark:bg-cyan-300/10 dark:text-cyan-300">
              <UploadCloud className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">Choose a PDF file</p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Maximum size: {MAX_UPLOAD_MB} MB</p>
            </div>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
              disabled={isUploading}
            />
          </label>

          {file ? (
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{file.name}</p>
                  <p className="mt-1 text-xs opacity-80">{formatFileSize(file.size)}</p>
                </div>
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/20 bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          ) : null}

          {isUploading ? (
            <div className="space-y-2">
              <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,#14b8a6,#22d3ee,#fbbf24)] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Uploading and indexing... {progress}%</p>
            </div>
          ) : null}

          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="ghost" onClick={() => handleOpenChange(false)} disabled={isUploading}>
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={!file || isUploading} className="gap-2">
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
              {isUploading ? 'Indexing' : 'Upload PDF'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
