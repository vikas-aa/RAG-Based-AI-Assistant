'use client';

import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { streamChat } from '@/features/chat/services/chat.service';
import { useChatStore } from '@/features/chat/store/chat-store';
import { ChatMessage } from '@/features/chat/types/chat.types';
import { getApiErrorMessage } from '@/shared/lib/api-error';

function createClientId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function useChat() {
  const addMessage = useChatStore((state) => state.addMessage);
  const updateMessage = useChatStore((state) => state.updateMessage);
  const setBackendSessionId = useChatStore((state) => state.setBackendSessionId);
  const setTyping = useChatStore((state) => state.setTyping);

  const sendMessage = useCallback(async (content: string) => {
    const state = useChatStore.getState();
    const activeSessionId = state.activeSessionId;
    const backendSessionId = state.sessions.find((session) => session.id === activeSessionId)?.backendSessionId;
    const documentIds = state.documents.map((document) => document.document_id);
    const assistantMessageId = createClientId();

    const message: ChatMessage = {
      id: createClientId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };

    addMessage(activeSessionId, message);
    addMessage(activeSessionId, {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      isStreaming: true
    });
    setTyping(true);

    let streamedContent = '';

    try {
      await streamChat(
        { message: content, session_id: backendSessionId, document_ids: documentIds },
        {
          onMetadata: (event) => {
            if (event.session_id) setBackendSessionId(activeSessionId, event.session_id);
            if (event.sources?.length) {
              updateMessage(activeSessionId, assistantMessageId, { sources: event.sources });
            }
          },
          onDelta: (event) => {
            const delta = event.content ?? '';
            if (!delta) return;
            streamedContent += delta;
            updateMessage(activeSessionId, assistantMessageId, {
              content: streamedContent,
              isStreaming: true
            });
          },
          onDone: (event) => {
            if (event.session_id) setBackendSessionId(activeSessionId, event.session_id);
            updateMessage(activeSessionId, assistantMessageId, {
              content: event.response || streamedContent || 'The assistant finished without returning content.',
              sources: event.sources ?? [],
              isStreaming: false
            });
          }
        }
      );
    } catch (error) {
      const message = getApiErrorMessage(error, 'Unable to fetch AI response. Check your backend connection.');
      updateMessage(activeSessionId, assistantMessageId, {
        content: message,
        isStreaming: false,
        isError: true
      });
      toast.error(message);
    } finally {
      setTyping(false);
    }
  }, [addMessage, setBackendSessionId, setTyping, updateMessage]);

  return {
    sendMessage,
    isSending: useChatStore((state) => state.isTyping)
  };
}
