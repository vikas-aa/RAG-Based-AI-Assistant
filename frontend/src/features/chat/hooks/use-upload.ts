'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { uploadPdf } from '@/features/chat/services/upload.service';

export function useUpload() {
  const [isUploading, setIsUploading] = useState(false);

  const uploadFile = async (file: File) => {
    setIsUploading(true);

    try {
      const result = await uploadPdf(file);
      toast.success(`${result.chunks} chunks indexed successfully.`);
    } catch (error) {
      toast.error('PDF upload failed. Confirm the backend is running and accepting files.');
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadFile,
    isUploading
  };
}
