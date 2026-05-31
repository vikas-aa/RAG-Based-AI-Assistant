'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { uploadPdf } from '@/services/upload.service';
import { useChatStore } from '@/store/chat-store';

export function useUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const upsertDocument = useChatStore((state) => state.upsertDocument);

  const uploadFile = async (file: File) => {
    setIsUploading(true);

    try {
      const result = await uploadPdf(file);
      upsertDocument(result.document);
      toast.success(`${result.document.original_filename} is ready.`);
      return result;
    } catch (error) {
      const detail = (error as any)?.response?.data?.detail;
      toast.error(detail || 'PDF upload failed. Please try again.');
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadFile,
    isUploading
  };
}
