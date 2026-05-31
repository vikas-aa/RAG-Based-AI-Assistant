'use client';

import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { postChat, streamChat } from '@/services/chat.service';
import { useChatStore } from '@/store/chat-store';
import { ChatMessage } from '@/types/chat.types';

function createMessage(role: ChatMessage['role'], content: string, extras: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date().toISOString(),
    ...extras
  };
}

export function useChat() {
  const activeSessionId = useChatStore((state) => state.activeSessionId);
  const addMessage = useChatStore((state) => state.addMessage);
  const updateMessage = useChatStore((state) => state.updateMessage);
  const setBackendSessionId = useChatStore((state) => state.setBackendSessionId);
  const setTyping = useChatStore((state) => state.setTyping);

  const runAssistantRequest = useCallback(
    async (params: { sessionId: string; content: string; assistantMessageId: string; backendSessionId?: string }) => {
      const { sessionId, content, assistantMessageId, backendSessionId } = params;
      setTyping(true);

      try {
        let receivedDelta = false;
        let completed = false;
        await streamChat(
          {
            message: content,
            session_id: backendSessionId
          },
          {
            onMetadata: (event) => {
              if (event.session_id) setBackendSessionId(sessionId, event.session_id);
              updateMessage(sessionId, assistantMessageId, { sources: event.sources ?? [] });
            },
            onDelta: (delta) => {
              receivedDelta = true;
              updateMessage(sessionId, assistantMessageId, (message) => ({
                ...message,
                content: `${message.content}${delta}`
              }));
            },
            onDone: (event) => {
              completed = true;
              if (event.response) receivedDelta = true;
              if (event.session_id) setBackendSessionId(sessionId, event.session_id);
              updateMessage(sessionId, assistantMessageId, (message) => ({
                ...message,
                content: event.response || message.content,
                sources: event.sources ?? message.sources,
                isStreaming: false
              }));
            },
            onError: (event) => {
              throw new Error(event.content || 'The assistant had trouble finishing the response.');
            }
          }
        );

        if (!completed || !receivedDelta) {
          updateMessage(sessionId, assistantMessageId, {
            content: 'The assistant could not complete that response. Please try again.',
            isStreaming: false,
            isError: true
          });
        }
      } catch (streamError) {
        try {
          const response = await postChat({
            message: content,
            session_id: backendSessionId
          });
          setBackendSessionId(sessionId, response.session_id);
          updateMessage(sessionId, assistantMessageId, {
            content: response.response,
            sources: response.sources,
            isStreaming: false
          });
        } catch (error) {
          const detail = (error as any)?.response?.data?.detail || (streamError as Error)?.message;
          toast.error(detail || 'The assistant could not complete that response. Please try again.');
          updateMessage(sessionId, assistantMessageId, {
            content: detail || 'The assistant could not complete that response. Please try again.',
            isStreaming: false,
            isError: true
          });
        }
      } finally {
        setTyping(false);
      }
    },
    [setBackendSessionId, setTyping, updateMessage]
  );

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || useChatStore.getState().isTyping) return;

      const state = useChatStore.getState();
      const sessionId = activeSessionId || state.createSession();
      const activeSession = state.sessions.find((session) => session.id === sessionId);
      const assistantMessage = createMessage('assistant', '', { isStreaming: true, sources: [] });

      addMessage(sessionId, createMessage('user', trimmed));
      addMessage(sessionId, assistantMessage);
      await runAssistantRequest({
        sessionId,
        content: trimmed,
        assistantMessageId: assistantMessage.id,
        backendSessionId: activeSession?.backendSessionId
      });
    },
    [activeSessionId, addMessage, runAssistantRequest]
  );

  const regenerateMessage = useCallback(
    async (messageId?: string) => {
      const state = useChatStore.getState();
      if (state.isTyping) return;

      const sessionId = state.activeSessionId;
      const session = state.sessions.find((item) => item.id === sessionId);
      if (!session) return;

      const assistantIndex = messageId
        ? session.messages.findIndex((message) => message.id === messageId && message.role === 'assistant')
        : session.messages.map((message) => message.role).lastIndexOf('assistant');

      if (assistantIndex < 0) return;

      const userMessage = [...session.messages.slice(0, assistantIndex)].reverse().find((message) => message.role === 'user');
      const assistantMessage = session.messages[assistantIndex];
      if (!userMessage || !assistantMessage) {
        toast.error('There is no previous message to regenerate.');
        return;
      }

      updateMessage(sessionId, assistantMessage.id, {
        content: '',
        isStreaming: true,
        isError: false,
        sources: [],
        timestamp: new Date().toISOString()
      });

      await runAssistantRequest({
        sessionId,
        content: userMessage.content,
        assistantMessageId: assistantMessage.id,
        backendSessionId: session.backendSessionId
      });
    },
    [runAssistantRequest, updateMessage]
  );

  return {
    sendMessage,
    regenerateMessage,
    isSending: useChatStore((state) => state.isTyping)
  };
}
