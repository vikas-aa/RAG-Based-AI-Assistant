'use client';

import { Toaster } from 'react-hot-toast';

export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: '1rem',
          background: 'rgba(15, 23, 42, 0.96)',
          color: '#e2e8f0',
          border: '1px solid rgba(148, 163, 184, 0.16)'
        }
      }}
    />
  );
}
