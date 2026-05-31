'use client';

import { useState } from 'react';
import { FileText, UploadCloud, X } from 'lucide-react';
import { useUpload } from '@/hooks/use-upload';
import { useChatStore } from '@/store/chat-store';
import { formatFileSize } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

export function UploadModal() {
  const isOpen = useChatStore((state) => state.isUploadOpen);
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const { uploadFile, isUploading } = useUpload();
  const [file, setFile] = useState<File | null>(null);

  const handleUpload = async () => {
    if (!file) return;
    await uploadFile(file);
    setFile(null);
    setUploadOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setUploadOpen}>
      <DialogContent className="max-w-xl border border-zinc-200 bg-white p-0 text-zinc-950 dark:border-white/10 dark:bg-zinc-950 dark:text-white">
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 p-5 dark:border-white/10">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-teal-600 dark:text-teal-300">Upload PDF</p>
            <h2 className="mt-2 text-xl font-semibold">Add document knowledge</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setUploadOpen(false)} aria-label="Close upload modal">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="space-y-5 p-5">
          <label className="flex min-h-[176px] cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center transition hover:border-teal-500 hover:bg-teal-50 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-teal-500/10">
            <UploadCloud className="h-10 w-10 text-teal-600 dark:text-teal-300" />
            <div>
              <p className="font-medium">Select a PDF file</p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Your document will be prepared for private answers.</p>
            </div>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>

          {file ? (
            <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3 text-sm dark:border-white/10 dark:bg-white/[0.04]">
              <FileText className="h-5 w-5 text-amber-600 dark:text-amber-300" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{file.name}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{formatFileSize(file.size)}</p>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="ghost" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button variant="secondary" onClick={handleUpload} disabled={!file || isUploading}>
              {isUploading ? 'Indexing...' : 'Upload and index'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
