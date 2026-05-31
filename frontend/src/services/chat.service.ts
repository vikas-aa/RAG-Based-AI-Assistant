import { API_BASE_URL, API_ENDPOINTS } from '@/constants';
import api from '@/services/api';
import { ChatRequest, ChatResponse, StreamEvent } from '@/types/chat.types';

export async function postChat(payload: ChatRequest): Promise<ChatResponse> {
  const response = await api.post<ChatResponse>(API_ENDPOINTS.CHAT, payload);
  return response.data;
}

interface StreamHandlers {
  onEvent?: (event: StreamEvent) => void;
  onMetadata?: (event: StreamEvent) => void;
  onDelta?: (delta: string, event: StreamEvent) => void;
  onDone?: (event: StreamEvent) => void;
  onError?: (event: StreamEvent) => void;
  signal?: AbortSignal;
}

export async function streamChat(payload: ChatRequest, handlers: StreamHandlers = {}) {
  const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.CHAT_STREAM}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload),
    signal: handlers.signal
  });

  if (!response.ok || !response.body) {
    throw new Error('Streaming response was not available.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split('\n\n');
    buffer = frames.pop() ?? '';

    for (const frame of frames) {
      const dataLine = frame
        .split('\n')
        .find((line) => line.startsWith('data:'));

      if (!dataLine) continue;
      let event: StreamEvent;
      try {
        event = JSON.parse(dataLine.replace(/^data:\s*/, '')) as StreamEvent;
      } catch {
        handlers.onError?.({
          type: 'error',
          content: 'The response stream was interrupted.'
        });
        continue;
      }

      handlers.onEvent?.(event);

      if (event.type === 'metadata') handlers.onMetadata?.(event);
      if (event.type === 'delta') handlers.onDelta?.(event.content ?? '', event);
      if (event.type === 'done') handlers.onDone?.(event);
      if (event.type === 'error') handlers.onError?.(event);
    }
  }
}
