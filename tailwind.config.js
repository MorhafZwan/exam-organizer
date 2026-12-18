/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#071426',
          800: '#0B1F3A',
          700: '#0E2A47',
          600: '#13345A',
        },
        gold: {
          300: '#F1D98A',
          400: '#E1C15F',
          500: '#D4AF37',
          600: '#B8860B',
        },
        grass: {
          300: '#B8E0A5',
          400: '#A3D98B',
          500: '#86C06C',
          600: '#5A9E4C',
          700: '#4F9A43',
        },
      },
      fontFamily: {
        display: ['Cairo', 'Tajawal', 'sans-serif'],
        body: ['"IBM Plex Sans Arabic"', 'Cairo', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(212,175,55,.15), 0 10px 30px -10px rgba(212,175,55,.25)',
        card: '0 4px 24px -8px rgba(0,0,0,.35)',
        soft: '0 2px 12px -4px rgba(0,0,0,.15)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .5s ease-out both',
        'fade-in': 'fade-in .4s ease-out both',
        shimmer: 'shimmer 2s linear infinite',
        float: 'float 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
