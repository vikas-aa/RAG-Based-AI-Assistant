const configuredApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, '');
export const MAX_UPLOAD_MB = Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_MB || 25);

export const API_ENDPOINTS = {
  HEALTH: '/api/health',
  CHAT: '/api/chat',
  CHAT_STREAM: '/api/chat/stream',
  DOCUMENTS: '/api/documents',
  UPLOAD_PDF: '/api/documents/upload'
};

export const QUICK_PROMPTS = [
  'Summarize the latest document upload.',
  'What are the key facts from the PDF?',
  'Explain this document in simple terms.',
  'List the most important sections from the PDF.'
];

export const NAV_ITEMS = [
  { label: 'Chat', href: '/chat' }
];
