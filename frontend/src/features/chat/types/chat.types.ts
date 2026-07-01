export type ChatRole = 'user' | 'assistant';

export interface SourceCitation {
  chunk_id: string;
  document_id: string;
  document_name: string;
  page_number?: number | null;
  chunk_index?: number | null;
  score?: number | null;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  sources?: SourceCitation[];
  isStreaming?: boolean;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  backendSessionId?: string;
}

export interface ChatRequest {
  message: string;
  session_id?: string;
  document_ids?: string[];
}

export interface ChatResponse {
  response: string;
  session_id: string;
  sources: SourceCitation[];
  model: string;
  conversation_type?: 'standard' | 'document';
  document_ids?: string[];
}

export interface StreamEvent {
  type: 'metadata' | 'delta' | 'done' | 'error';
  session_id?: string | null;
  content?: string | null;
  response?: string | null;
  sources?: SourceCitation[];
  conversation_type?: 'standard' | 'document' | null;
  document_ids?: string[];
}
