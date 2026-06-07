'use client';

import { useEffect, useRef } from 'react';

export function useScrollToBottom(dependency: unknown) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    element.scrollTo({
      top: element.scrollHeight,
      behavior: 'smooth'
    });
  }, [dependency]);

  return scrollRef;
}
