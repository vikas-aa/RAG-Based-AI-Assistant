import type { AxiosProgressEvent } from 'axios';
import { API_ENDPOINTS } from '@/shared/config';
import api from '@/shared/services/api';
import { UploadResponse } from '@/features/chat/types/document.types';

export async function uploadPdf(file: File, onProgress?: (progress: number) => void): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<UploadResponse>(API_ENDPOINTS.UPLOAD_PDF, formData, {
    onUploadProgress: (event: AxiosProgressEvent) => {
      if (!event.total || !onProgress) return;
      onProgress(Math.min(95, Math.round((event.loaded / event.total) * 100)));
    }
  });

  return response.data;
}
