import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config';
import api from '@/shared/services/api';
import type { ChatRequest, ChatResponse, StreamEvent } from '@/features/chat/types/chat.types';

interface StreamChatCallbacks {
  onMetadata?: (event: StreamEvent) => void;
  onDelta?: (event: StreamEvent) => void;
  onDone?: (event: StreamEvent) => void;
  onError?: (event: StreamEvent) => void;
}

function getHeaders() {
  const apiKey = process.env.NEXT_PUBLIC_API_KEY;
  return {
    'Content-Type': 'application/json',
    ...(apiKey ? { 'X-API-Key': apiKey } : {})
  };
}

function parseEvent(rawEvent: string): StreamEvent | null {
  const payload = rawEvent
    .split(/\r?\n/)
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trimStart())
    .join('\n')
    .trim();

  if (!payload) return null;
  return JSON.parse(payload) as StreamEvent;
}

function handleEvent(event: StreamEvent, callbacks: StreamChatCallbacks) {
  if (event.type === 'metadata') callbacks.onMetadata?.(event);
  if (event.type === 'delta') callbacks.onDelta?.(event);
  if (event.type === 'done') callbacks.onDone?.(event);
  if (event.type === 'error') {
    callbacks.onError?.(event);
    throw new Error(event.content || 'The assistant could not complete that response.');
  }
}

export async function postChat(request: ChatRequest): Promise<ChatResponse> {
  const response = await api.post<ChatResponse>(API_ENDPOINTS.CHAT, request);
  return response.data;
}

export async function streamChat(request: ChatRequest, callbacks: StreamChatCallbacks = {}) {
  const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.CHAT_STREAM}`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(request)
  });

  if (!response.ok) {
    const body = await response.text();
    let message = body.trim();
    try {
      const payload = JSON.parse(body) as { detail?: unknown };
      if (typeof payload.detail === 'string' && payload.detail.trim()) {
        message = payload.detail;
      }
    } catch {
      message = body.trim();
    }
    throw new Error(message || `Chat request failed with status ${response.status}.`);
  }

  if (!response.body) {
    const fallback = await postChat(request);
    callbacks.onMetadata?.({
      type: 'metadata',
      session_id: fallback.session_id,
      sources: fallback.sources,
      conversation_type: fallback.conversation_type,
      document_ids: fallback.document_ids
    });
    callbacks.onDone?.({
      type: 'done',
      session_id: fallback.session_id,
      response: fallback.response,
      sources: fallback.sources,
      conversation_type: fallback.conversation_type,
      document_ids: fallback.document_ids
    });
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop() ?? '';

    for (const rawEvent of events) {
      const event = parseEvent(rawEvent);
      if (event) handleEvent(event, callbacks);
    }
  }

  buffer += decoder.decode();
  if (buffer.trim()) {
    const event = parseEvent(buffer);
    if (event) handleEvent(event, callbacks);
  }
}

export async function cleanupSession(sessionId: string, keepalive = false) {
  if (!sessionId) return;
  await fetch(`${API_BASE_URL}${API_ENDPOINTS.SESSION_CLEANUP(sessionId)}`, {
    method: 'POST',
    headers: getHeaders(),
    body: '{}',
    keepalive
  });
}
