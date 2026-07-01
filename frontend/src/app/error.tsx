'use client';

import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-app app-text p-6">
      <div className="surface-card w-full max-w-md rounded-xl p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-rose-500/20 bg-rose-50 text-rose-700 dark:bg-rose-500/[0.12] dark:text-rose-100">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-xl font-semibold">Something went wrong</h1>
        <p className="app-muted mt-2 text-sm leading-6">The workspace hit an unexpected UI error.</p>
        <Button className="mt-5 gap-2" onClick={reset}>
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    </main>
  );
}
