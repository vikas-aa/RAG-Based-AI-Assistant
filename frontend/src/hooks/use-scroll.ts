'use client';

import { useEffect, useRef } from 'react';

export function useScrollToBottom(dependencies: number) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    element.scrollTo({
      top: element.scrollHeight,
      behavior: 'smooth'
    });
  }, [dependencies]);

  return scrollRef;
}
