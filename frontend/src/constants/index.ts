export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';

export const API_ENDPOINTS = {
  CHAT: '/chat',
  UPLOAD_PDF: '/upload-pdf'
};

export const NAV_ITEMS = [
  { label: 'Chat', href: '/chat' },
  { label: 'Docs', href: '/chat' },
  { label: 'Support', href: '/chat' }
];

export const QUICK_PROMPTS = [
  'Summarize the latest document upload.',
  'What are the key facts from the PDF?',
  'Explain this document in simple terms.',
  'List the most important sections from the PDF.'
];
