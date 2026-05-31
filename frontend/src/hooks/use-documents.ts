'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getDocuments } from '@/services/document.service';
import { useChatStore } from '@/store/chat-store';

export function useDocuments() {
  const [isLoading, setIsLoading] = useState(false);
  const documents = useChatStore((state) => state.documents);
  const setDocuments = useChatStore((state) => state.setDocuments);

  const refreshDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getDocuments();
      setDocuments(response.documents);
    } catch (error) {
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
    refreshDocuments
  };
}

