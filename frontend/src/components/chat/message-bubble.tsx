'use client';

import { Clipboard, Copy, RefreshCcw, Sparkles, UserRound } from 'lucide-react';
import { memo, useState } from 'react';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from '@/components/ui/button';
import { ChatMessage } from '@/types/chat.types';
import { cn, formatTimestamp } from '@/lib/utils';

interface MessageBubbleProps {
  message: ChatMessage;
  canRegenerate?: boolean;
  isSending?: boolean;
  onRegenerate?: (messageId: string) => void;
}

export const MessageBubble = memo(function MessageBubble({ message, canRegenerate, isSending, onRegenerate }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const copyContent = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success('Copied.');
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <article className={cn('group flex min-w-0 gap-3', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser ? (
        <div className="mt-1 hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-500/10 text-teal-700 ring-1 ring-teal-500/10 dark:text-teal-300 sm:flex">
          <Sparkles className="h-4 w-4" />
        </div>
      ) : null}

      <div className={cn('flex min-w-0 max-w-[min(760px,100%)] flex-col', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'min-w-0 overflow-hidden rounded-lg px-4 py-3.5 shadow-sm transition duration-200 group-hover:shadow-md sm:px-5 sm:py-4',
            isUser
              ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
              : 'border border-zinc-200/80 bg-white/95 text-zinc-800 dark:border-white/10 dark:bg-zinc-900/80 dark:text-zinc-100',
            message.isError ? 'border border-rose-500/50 bg-rose-50 text-rose-950 dark:bg-rose-950/30 dark:text-rose-100' : ''
          )}
        >
          <div className={cn('markdown-body break-words text-sm leading-7 sm:text-[15px]', isUser ? 'markdown-user' : '')}>
            {message.content ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm as any]}
                components={{
                  code(props: any) {
                    const { inline, className, children, ...rest } = props;
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div" customStyle={{ margin: 0 }} {...rest}>
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    ) : (
                      <code
                        className={cn(
                          'rounded-md px-1.5 py-0.5 text-sm',
                          isUser
                            ? 'bg-white/20 text-white dark:bg-zinc-950/10 dark:text-zinc-950'
                            : 'bg-zinc-100 text-teal-700 dark:bg-white/10 dark:text-teal-200'
                        )}
                        {...rest}
                      >
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {message.content}
              </ReactMarkdown>
            ) : (
              <span className="inline-flex h-6 items-center gap-1.5 text-zinc-500 dark:text-zinc-400" aria-label="AI is typing">
                {Array.from({ length: 3 }).map((_, index) => (
                  <span
                    key={index}
                    className="h-2 w-2 animate-pulse rounded-full bg-current"
                    style={{ animationDelay: `${index * 130}ms` }}
                  />
                ))}
              </span>
            )}
          </div>
        </div>

        <div
          className={cn(
            'mt-1.5 flex min-h-8 items-center gap-1.5 text-[11px] text-zinc-500 opacity-80 transition group-hover:opacity-100 dark:text-zinc-400',
            isUser ? 'justify-end' : 'justify-start'
          )}
        >
          <span className="px-1">{formatTimestamp(message.timestamp)}</span>
          {!isUser && message.content ? (
            <>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copyContent} aria-label="Copy response" title="Copy response">
                {copied ? <Clipboard className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </Button>
              {canRegenerate ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onRegenerate?.(message.id)}
                  disabled={isSending}
                  aria-label="Regenerate response"
                  title="Regenerate response"
                >
                  <RefreshCcw className={cn('h-3.5 w-3.5', isSending ? 'animate-spin' : '')} />
                </Button>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      {isUser ? (
        <div className="mt-1 hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950 sm:flex">
          <UserRound className="h-4 w-4" />
        </div>
      ) : null}
    </article>
  );
});
