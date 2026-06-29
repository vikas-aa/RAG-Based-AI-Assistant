import './globals.css';
import type { Metadata } from 'next';
import { ThemeProvider } from '@/shared/components/common/theme-provider';
import { AppToaster } from '@/shared/components/ui/toast';

export const metadata: Metadata = {
  title: 'RAG AI Assistant',
  description: 'AI-powered retrieval augmented generation chat interface for PDF knowledge retrieval.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-app text-zinc-950 dark:text-zinc-100">
        <ThemeProvider>
          <AppToaster />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
