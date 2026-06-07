'use client';

import { useState } from 'react';
import { UploadCloud, X } from 'lucide-react';
import { useUpload } from '@/features/chat/hooks/use-upload';
import { useChatStore } from '@/features/chat/store/chat-store';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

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
      <DialogContent className="max-w-xl rounded-[2rem] border border-white/10 bg-slate-950/95 p-8 shadow-glow backdrop-blur-xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-sky-300/80">Upload PDF</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Add knowledge from your documents.</h2>
          </div>
          <Button variant="ghost" onClick={() => setUploadOpen(false)} className="h-11 w-11 rounded-2xl border border-white/10 p-0 text-slate-300">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="mt-8 space-y-6">
          <label className="flex min-h-[160px] flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-slate-700/80 bg-slate-900/80 p-8 text-center text-slate-400 transition hover:border-sky-400/80 hover:text-slate-100">
            <UploadCloud className="h-12 w-12 text-sky-400" />
            <div>
              <p className="text-base font-medium text-white">Choose a PDF file</p>
              <p className="text-sm text-slate-400">Supported file type: .pdf</p>
            </div>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>
          {file && (
            <p className="text-sm text-slate-300">Selected file: <span className="font-medium text-white">{file.name}</span></p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleUpload} disabled={!file || isUploading}>
              {isUploading ? 'Uploading...' : 'Upload PDF'}
            </Button>
            <Button variant="ghost" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
