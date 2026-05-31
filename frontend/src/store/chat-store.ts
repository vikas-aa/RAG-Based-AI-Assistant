'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ChatMessage } from '@/types/chat.types';

interface ChatState {
  messages: ChatMessage[];
  isTyping: boolean;
  isUploadOpen: boolean;
  theme: 'light' | 'dark';
  addMessage: (message: ChatMessage) => void;
  setTyping: (value: boolean) => void;
  setUploadOpen: (value: boolean) => void;
  toggleTheme: () => void;
  restoreTheme: () => void;
  resetMessages: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      isTyping: false,
      isUploadOpen: false,
      theme: 'dark',
      addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
      setTyping: (value) => set({ isTyping: value }),
      setUploadOpen: (value) => set({ isUploadOpen: value }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      restoreTheme: () => {
        if (typeof window === 'undefined') return;
        const savedTheme = window.localStorage.getItem('rag-theme');
        if (savedTheme === 'dark' || savedTheme === 'light') {
          set({ theme: savedTheme });
        }
      },
      resetMessages: () => set({ messages: [] })
    }),
    {
      name: 'rag-ai-store',
      partialize: (state) => ({ theme: state.theme })
    }
  )
);
