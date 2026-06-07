import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './public/index.html'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        glow: '0 20px 80px rgba(67, 56, 202, 0.16)',
        panel: '0 24px 90px rgba(15, 23, 42, 0.18)'
      },
      backgroundImage: {
        'glass-gradient': 'radial-gradient(circle at top, rgba(255,255,255,0.18), transparent 40%)'
      },
      colors: {
        surface: 'rgba(15, 23, 42, 0.88)',
        muted: 'rgba(148, 163, 184, 0.85)'
      }
    }
  },
  plugins: []
};

export default config;
