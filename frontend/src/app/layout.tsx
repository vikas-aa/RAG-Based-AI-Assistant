import './globals.css';
import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/common/theme-provider';
import { AppToaster } from '@/components/ui/toast';

export const metadata: Metadata = {
  title: 'RAG Studio',
  description: 'A polished private AI workspace for chat and PDF knowledge.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <ThemeProvider>
          <AppToaster />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
