'use client';

import React from 'react';
import type { CSSProperties } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { Pluggable } from 'unified';
import { ChatMessage } from '@/features/chat/types/chat.types';
import { cn } from '@/shared/lib/utils';

interface MessageBubbleProps {
  message: ChatMessage;
}

const markdownPlugins: Pluggable[] = [remarkGfm as Pluggable];
const syntaxTheme = oneDark as Record<string, CSSProperties>;

function TypingDots() {
  return (
    <span className="flex min-w-44 flex-col gap-2 py-1" aria-label="Assistant is typing">
      <span className="skeleton-shimmer h-3 w-36 rounded-full bg-[var(--control-hover-bg)]" />
      <span className="inline-flex items-center gap-1.5">
        {Array.from({ length: 3 }).map((_, index) => (
          <span
            key={index}
            className="h-2 w-2 animate-pulse rounded-full bg-[var(--muted-fg)]"
            style={{ animationDelay: `${index * 140}ms` }}
          />
        ))}
      </span>
    </span>
  );
}

export const MessageBubble = React.memo(function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isError = Boolean(message.isError);
  const showTyping = !isUser && message.isStreaming && !message.content.trim();

  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <article
        className={cn(
          'chat-bubble max-w-[92%] rounded-2xl px-4 py-3 text-[15px] leading-7 sm:max-w-[75%] sm:px-5',
          isUser
            ? 'chat-bubble-user max-w-[88%] rounded-br-md sm:max-w-[70%]'
            : 'chat-bubble-assistant rounded-bl-md',
          isError ? 'border border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-100' : ''
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        ) : showTyping ? (
          <TypingDots />
        ) : (
          <div className="markdown-body max-w-none break-words">
            <ReactMarkdown
              remarkPlugins={markdownPlugins}
              components={{
                a({ children, ...props }) {
                  return (
                    <a className="font-medium text-[var(--accent)] underline underline-offset-4" target="_blank" rel="noreferrer" {...props}>
                      {children}
                    </a>
                  );
                },
                table({ children }) {
                  return (
                    <div className="my-4 overflow-x-auto rounded-lg ring-1 ring-[var(--line)]">
                      <table className="min-w-full border-collapse text-left text-sm">{children}</table>
                    </div>
                  );
                },
                th({ children }) {
                  return <th className="bg-[var(--control-hover-bg)] px-3 py-2 font-semibold text-[var(--app-fg)]">{children}</th>;
                },
                td({ children }) {
                  return <td className="border-t border-[var(--line)] px-3 py-2 align-top">{children}</td>;
                },
                code({ className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return match ? (
                    <SyntaxHighlighter
                      style={syntaxTheme}
                      language={match[1]}
                      PreTag="div"
                      customStyle={{
                        margin: '1rem 0',
                        borderRadius: '0.75rem',
                        padding: '1rem',
                        background: '#18181b'
                      }}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className="rounded-md bg-[var(--button-soft-bg)] px-1.5 py-0.5 text-sm text-[var(--button-soft-fg)]" {...props}>
                      {children}
                    </code>
                  );
                }
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {!isUser && message.sources?.length ? (
          <details className="app-muted mt-3 text-xs open:text-[var(--app-fg)]">
            <summary className="cursor-pointer select-none font-medium">Citations</summary>
            <div className="mt-2 space-y-2">
              {message.sources.map((source, index) => (
                <div key={`${source.chunk_id}-${index}`} className="rounded-lg border border-[var(--line)] bg-[var(--control-bg)] p-3">
                  <div className="flex flex-wrap items-center gap-2 font-medium">
                    <span>[{index + 1}]</span>
                    <span>{source.document_name}</span>
                    {source.page_number ? <span>Page {source.page_number}</span> : null}
                  </div>
                  <p className="mt-1 line-clamp-3 leading-5">{source.excerpt}</p>
                </div>
              ))}
            </div>
          </details>
        ) : null}
      </article>
    </div>
  );
});
