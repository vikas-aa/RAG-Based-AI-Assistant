'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { uploadDocument } from '@/features/chat/services/upload.service';
import { useChatStore } from '@/features/chat/store/chat-store';
import type { UploadResponse } from '@/features/chat/types/document.types';
import { getApiErrorMessage } from '@/shared/lib/api-error';

export function useUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const upsertDocument = useChatStore((state) => state.upsertDocument);
  const setBackendSessionId = useChatStore((state) => state.setBackendSessionId);

  const uploadFile = async (file: File): Promise<UploadResponse | null> => {
    setIsUploading(true);
    setProgress(3);

    try {
      const state = useChatStore.getState();
      const activeSessionId = state.activeSessionId;
      const backendSessionId = state.sessions.find((session) => session.id === activeSessionId)?.backendSessionId;
      if (!backendSessionId) {
        throw new Error('No active session is available for upload.');
      }

      const result = await uploadDocument(file, backendSessionId, setProgress);
      setBackendSessionId(activeSessionId, result.session_id);
      upsertDocument(result.document);
      setProgress(100);
      toast.success(`${result.chunks} chunks indexed successfully.`);
      return result;
    } catch (error) {
      const message = getApiErrorMessage(error, 'Document upload failed. Confirm the backend is running and accepting files.');
      toast.error(message);
      setProgress(0);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadFile,
    isUploading,
    progress,
    resetProgress: () => setProgress(0)
  };
}
