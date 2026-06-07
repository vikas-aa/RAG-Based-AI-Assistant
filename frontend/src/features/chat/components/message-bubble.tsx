'use client';

import React, { useState } from 'react';
import { Clipboard, Copy } from 'lucide-react';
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
  const bubbleClasses = cn(
    'group relative rounded-3xl border p-5 shadow-sm transition duration-200',
    message.role === 'user'
      ? 'border-slate-700/70 bg-slate-900/80 text-slate-100'
      : 'border-slate-700/70 bg-slate-950/90 text-slate-100'
  );

  const copyContent = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className={bubbleClasses}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-white">{message.role === 'user' ? 'You' : 'Assistant'}</p>
          <p className="text-xs text-slate-400">{formatTimestamp(new Date(message.timestamp))}</p>
        </div>
        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white" onClick={copyContent}>
          {copied ? <Clipboard className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>
      <div className="markdown-body prose prose-invert max-w-none text-sm leading-7">
        <ReactMarkdown remarkPlugins={markdownPlugins} components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            return match ? (
              <SyntaxHighlighter style={syntaxTheme} language={match[1]} PreTag="div">
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            ) : (
              <code className="rounded-md bg-slate-800 px-1.5 py-0.5 text-sm text-emerald-300" {...props}>
                {children}
              </code>
            );
          }
        }}>
          {message.content}
        </ReactMarkdown>
      </div>
      <SourceList sources={message.sources} />
    </div>
  );
});
