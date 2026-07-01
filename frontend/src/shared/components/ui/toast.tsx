'use client';

import { Toaster } from 'react-hot-toast';

export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: '0.5rem',
          background: 'var(--card-bg)',
          color: 'var(--card-fg)',
          border: '1px solid var(--line)',
          boxShadow: '0 18px 60px rgba(15, 23, 42, 0.18)'
        }
      }}
    />
  );
}
