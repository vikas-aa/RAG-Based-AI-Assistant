import { API_ENDPOINTS } from '@/shared/config';
import api from '@/shared/services/api';
import { DocumentListResponse } from '@/features/chat/types/document.types';

export async function getDocuments(): Promise<DocumentListResponse> {
  const response = await api.get<DocumentListResponse>(API_ENDPOINTS.DOCUMENTS);
  return response.data;
}

