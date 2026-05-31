import { API_ENDPOINTS } from '@/constants';
import api from '@/services/api';
import { DocumentListResponse } from '@/types/document.types';

export async function getDocuments(): Promise<DocumentListResponse> {
  const response = await api.get<DocumentListResponse>(API_ENDPOINTS.DOCUMENTS);
  return response.data;
}

