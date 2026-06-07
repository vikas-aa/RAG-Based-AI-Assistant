'use client';

import api from '@/shared/services/api';

export interface ChatResponse {
  response: string;
}

export async function postChat(message: string): Promise<ChatResponse> {
  const response = await api.post<ChatResponse>('/chat', { message });
  return response.data;
}
