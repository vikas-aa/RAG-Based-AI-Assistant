'use client';

import { createWithEqualityFn } from 'zustand/traditional';
import { ChatMessage, ChatSession } from '@/features/chat/types/chat.types';
import { DocumentSummary } from '@/features/chat/types/document.types';

type Theme = 'light' | 'dark';
type MessageUpdate = Partial<ChatMessage> | ((message: ChatMessage) => ChatMessage);

interface ChatState {
  sessions: ChatSession[];
  activeSessionId: string;
  documents: DocumentSummary[];
  isTyping: boolean;
  isUploadOpen: boolean;
  theme: Theme;
  createSession: () => string;
  setActiveSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => void;
  addMessage: (sessionId: string, message: ChatMessage) => void;
  updateMessage: (sessionId: string, messageId: string, update: MessageUpdate) => void;
  setBackendSessionId: (sessionId: string, backendSessionId: string) => void;
  resetActiveSession: () => void;
  resetMessages: () => void;
  setDocuments: (documents: DocumentSummary[]) => void;
  upsertDocument: (document: DocumentSummary) => void;
  setTyping: (value: boolean) => void;
  setUploadOpen: (value: boolean) => void;
  toggleTheme: () => void;
  restoreTheme: () => void;
}

function createId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createBackendSessionId() {
  const randomPart =
    typeof crypto !== 'undefined' && 'getRandomValues' in crypto
      ? Array.from(crypto.getRandomValues(new Uint32Array(2)), (value) => value.toString(16)).join('')
      : Math.random().toString(16).slice(2, 14);
  return `session_${Date.now().toString(36)}_${randomPart}`.slice(0, 64);
}

function createSessionRecord(): ChatSession {
  const timestamp = new Date().toISOString();
  return {
    id: createId(),
    title: 'New chat',
    messages: [],
    createdAt: timestamp,
    updatedAt: timestamp,
    backendSessionId: createBackendSessionId()
  };
}

function titleFromMessage(content: string) {
  const compact = content.replace(/\s+/g, ' ').trim();
  if (!compact) return 'New chat';
  return compact.length > 56 ? `${compact.slice(0, 53)}...` : compact;
}

function sortDocuments(documents: DocumentSummary[]) {
  return [...documents].sort((left, right) => right.uploaded_at.localeCompare(left.uploaded_at));
}

const initialSession = createSessionRecord();

export const useChatStore = createWithEqualityFn<ChatState>()(
  (set, get) => ({
    sessions: [initialSession],
    activeSessionId: initialSession.id,
    documents: [],
    isTyping: false,
    isUploadOpen: false,
    theme: 'light',
    createSession: () => {
      const session = createSessionRecord();
      set((state) => ({
        sessions: [session, ...state.sessions],
        activeSessionId: session.id,
        documents: []
      }));
      return session.id;
    },
    setActiveSession: (sessionId) => {
      if (get().sessions.some((session) => session.id === sessionId)) {
        set({ activeSessionId: sessionId, documents: [] });
      }
    },
    deleteSession: (sessionId) => {
      set((state) => {
        if (state.sessions.length <= 1) {
          const replacement = createSessionRecord();
          return { sessions: [replacement], activeSessionId: replacement.id, documents: [] };
        }

        const sessions = state.sessions.filter((session) => session.id !== sessionId);
        const activeSessionId = state.activeSessionId === sessionId ? sessions[0].id : state.activeSessionId;
        return { sessions, activeSessionId, documents: [] };
      });
    },
    addMessage: (sessionId, message) => {
      set((state) => ({
        sessions: state.sessions.map((session) => {
          if (session.id !== sessionId) return session;
          const isFirstUserMessage = session.messages.length === 0 && message.role === 'user';
          return {
            ...session,
            title: isFirstUserMessage ? titleFromMessage(message.content) : session.title,
            messages: [...session.messages, message],
            updatedAt: new Date().toISOString()
          };
        }),
        activeSessionId: sessionId
      }));
    },
    updateMessage: (sessionId, messageId, update) => {
      set((state) => ({
        sessions: state.sessions.map((session) => {
          if (session.id !== sessionId) return session;
          return {
            ...session,
            messages: session.messages.map((message) => {
              if (message.id !== messageId) return message;
              return typeof update === 'function' ? update(message) : { ...message, ...update };
            }),
            updatedAt: new Date().toISOString()
          };
        })
      }));
    },
    setBackendSessionId: (sessionId, backendSessionId) => {
      set((state) => ({
        sessions: state.sessions.map((session) => (session.id === sessionId ? { ...session, backendSessionId } : session))
      }));
    },
    resetActiveSession: () => {
      set((state) => ({
        sessions: state.sessions.map((session) =>
          session.id === state.activeSessionId
            ? {
                ...session,
                title: 'New chat',
                messages: [],
                backendSessionId: createBackendSessionId(),
                updatedAt: new Date().toISOString()
              }
            : session
        ),
        documents: []
      }));
    },
    resetMessages: () => get().resetActiveSession(),
    setDocuments: (documents) => set({ documents: sortDocuments(documents) }),
    upsertDocument: (document) => {
      set((state) => ({
        documents: sortDocuments([document, ...state.documents.filter((item) => item.document_id !== document.document_id)])
      }));
    },
    setTyping: (value) => set({ isTyping: value }),
    setUploadOpen: (value) => set({ isUploadOpen: value }),
    toggleTheme: () => {
      const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('rag-theme', nextTheme);
      }
      set({ theme: nextTheme });
    },
    restoreTheme: () => {
      if (typeof window === 'undefined') return;
      const storedTheme = window.localStorage.getItem('rag-theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const nextTheme = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : prefersDark ? 'dark' : 'light';
      set({ theme: nextTheme });
    }
  })
);
