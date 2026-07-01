'use client';

import { useCallback, useEffect } from 'react';
import { cleanupSession } from '@/features/chat/services/chat.service';
import { useChatStore } from '@/features/chat/store/chat-store';

function getBackendSessionIds() {
  return Array.from(
    new Set(
      useChatStore
        .getState()
        .sessions.map((session) => session.backendSessionId)
        .filter((sessionId): sessionId is string => Boolean(sessionId))
    )
  );
}

export function useSessionCleanup() {
  const cleanupCurrentSession = useCallback(async () => {
    const state = useChatStore.getState();
    const sessionId = state.sessions.find((session) => session.id === state.activeSessionId)?.backendSessionId;
    if (sessionId) {
      await cleanupSession(sessionId);
    }
  }, []);

  useEffect(() => {
    const cleanupAll = () => {
      for (const sessionId of getBackendSessionIds()) {
        cleanupSession(sessionId, true).catch(() => undefined);
      }
    };

    window.addEventListener('pagehide', cleanupAll);
    window.addEventListener('beforeunload', cleanupAll);
    return () => {
      window.removeEventListener('pagehide', cleanupAll);
      window.removeEventListener('beforeunload', cleanupAll);
    };
  }, []);

  return { cleanupCurrentSession };
}
