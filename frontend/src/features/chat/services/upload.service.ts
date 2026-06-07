'use client';

import { API_ENDPOINTS } from '@/shared/config';
import api from '@/shared/services/api';
import { UploadResponse } from '@/features/chat/types/document.types';

export async function uploadPdf(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<UploadResponse>(API_ENDPOINTS.UPLOAD_PDF, formData);

  return response.data;
}
