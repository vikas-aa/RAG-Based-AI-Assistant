'use client';

import { Toaster } from 'react-hot-toast';

export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: '0.5rem',
          background: 'rgba(24, 24, 27, 0.96)',
          color: '#e2e8f0',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 18px 60px rgba(0, 0, 0, 0.22)'
        }
      }}
    />
  );
}
