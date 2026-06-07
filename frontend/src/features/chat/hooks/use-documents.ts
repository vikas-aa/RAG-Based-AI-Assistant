'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getDocuments } from '@/features/chat/services/document.service';
import { useChatStore } from '@/features/chat/store/chat-store';

export function useDocuments() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const documents = useChatStore((state) => state.documents);
  const setDocuments = useChatStore((state) => state.setDocuments);

  const refreshDocuments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getDocuments();
      setDocuments(response.documents);
    } catch (error) {
      setError('Could not load indexed documents.');
      toast.error('Could not load indexed documents.');
    } finally {
      setIsLoading(false);
    }
  }, [setDocuments]);

  useEffect(() => {
    refreshDocuments();
  }, [refreshDocuments]);

  return {
    documents,
    isLoading,
    error,
    refreshDocuments
  };
}
