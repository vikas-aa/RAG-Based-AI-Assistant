const configuredApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, '');
export const MAX_UPLOAD_MB = Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_MB || 25);

export const API_ENDPOINTS = {
  HEALTH: '/api/health',
  CHAT: '/api/chat',
  CHAT_STREAM: '/api/chat/stream',
  DOCUMENTS: '/api/documents',
  UPLOAD_DOCUMENT: '/api/documents/upload',
  SESSION_CLEANUP: (sessionId: string) => `/api/sessions/${encodeURIComponent(sessionId)}/cleanup`
};

export const QUICK_PROMPTS = [
  'Summarize the uploaded document.',
  'What are the key points from the file?',
  'Explain this in simple terms.',
  'Ask a general technology question.'
];

export const NAV_ITEMS = [
  { label: 'Chat', href: '/chat' }
];
