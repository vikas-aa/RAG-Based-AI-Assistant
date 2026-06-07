'use client';

import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { postChat } from '@/features/chat/services/chat.service';
import { useChatStore } from '@/features/chat/store/chat-store';
import { ChatMessage } from '@/features/chat/types/chat.types';

export function useChat() {
  const activeSessionId = useChatStore((state) => state.activeSessionId);
  const addMessage = useChatStore((state) => state.addMessage);
  const setTyping = useChatStore((state) => state.setTyping);

  const sendMessage = useCallback(async (content: string) => {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };

    addMessage(activeSessionId, message);
    setTyping(true);

    try {
      const response = await postChat(content);
      addMessage(activeSessionId, {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      toast.error('Unable to fetch AI response. Check your backend connection.');
    } finally {
      setTyping(false);
    }
  }, [activeSessionId, addMessage, setTyping]);

  return {
    sendMessage,
    isSending: useChatStore((state) => state.isTyping)
  };
}
