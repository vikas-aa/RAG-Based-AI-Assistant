'use client';

import React, { useState } from 'react';
import { AlertTriangle, Bot, Check, Copy, UserRound } from 'lucide-react';
import type { CSSProperties } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { Pluggable } from 'unified';
import { ChatMessage } from '@/features/chat/types/chat.types';
import { cn, formatTimestamp } from '@/shared/lib/utils';
import { Button } from '@/shared/components/ui/button';
import { SourceList } from '@/features/chat/components/source-list';

interface MessageBubbleProps {
  message: ChatMessage;
}

const markdownPlugins: Pluggable[] = [remarkGfm as Pluggable];
const syntaxTheme = oneDark as Record<string, CSSProperties>;

export const MessageBubble = React.memo(function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isError = Boolean(message.isError);

  const copyContent = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <article
        className={cn(
          'group relative max-w-[min(820px,100%)] rounded-xl border p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-panel sm:p-5',
          !isError && isUser
            ? 'border-zinc-900 bg-[linear-gradient(135deg,#111114,#27272a)] text-white dark:border-cyan-300/25 dark:bg-[linear-gradient(135deg,#67e8f9,#2dd4bf)] dark:text-zinc-950'
            : '',
          !isError && !isUser ? 'premium-card text-zinc-900 dark:text-zinc-100' : '',
          isError ? 'border-rose-500/30 bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-100' : ''
        )}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                isUser
                  ? 'bg-white/10 text-white dark:bg-zinc-950/10 dark:text-zinc-950'
                  : 'bg-cyan-50 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-200',
                isError ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200' : ''
              )}
            >
              {isError ? <AlertTriangle className="h-4 w-4" /> : isUser ? <UserRound className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{isUser ? 'You' : 'Assistant'}</p>
              <p className={cn('text-xs', isUser ? 'text-white/70 dark:text-zinc-800/70' : 'text-zinc-500 dark:text-zinc-400')}>
                {formatTimestamp(message.timestamp)}
                {message.isStreaming ? ' - Generating' : ''}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'h-9 w-9 opacity-70 transition hover:opacity-100 focus:opacity-100',
              isUser ? 'hover:bg-white/10 dark:hover:bg-zinc-950/10' : ''
            )}
            onClick={copyContent}
            aria-label={copied ? 'Copied message' : 'Copy message'}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>

        <div className="markdown-body max-w-none text-sm leading-7">
          <ReactMarkdown
            remarkPlugins={markdownPlugins}
            components={{
              a({ children, ...props }) {
                return (
                  <a className="font-medium text-cyan-700 underline underline-offset-4 dark:text-cyan-200" target="_blank" rel="noreferrer" {...props}>
                    {children}
                  </a>
                );
              },
              code({ className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '');
                return match ? (
                  <SyntaxHighlighter style={syntaxTheme} language={match[1]} PreTag="div">
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code className="rounded-md bg-cyan-500/10 px-1.5 py-0.5 text-sm text-cyan-800 dark:text-cyan-200" {...props}>
                    {children}
                  </code>
                );
              }
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>

        {message.isStreaming ? (
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-[linear-gradient(90deg,#14b8a6,#22d3ee,#fbbf24)]" />
          </div>
        ) : null}

        <SourceList sources={message.sources} />
      </article>
    </div>
  );
});
