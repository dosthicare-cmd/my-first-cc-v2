/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#faf7f4',
          100: '#f3ece7',
          200: '#e8dbd2',
          300: '#d9c4b6',
          400: '#c9a998',
          500: '#b88a7a', // 主色 — 暖灰褐，安静不抢眼
          600: '#a07364',
          700: '#865e51',
          800: '#6d4c41',
          900: '#583e36',
        },
        accent: {
          purple: '#a78bfa',
          pink: '#e8a0b4',
          orange: '#c9a998',
          teal: '#8cb8a8',
        },
        surface: { DEFAULT: '#faf8f6', dark: '#1a1816' },
        pyq: { bg: '#ededed', card: '#ffffff', text: '#191919', muted: '#888888', link: '#576b95' },
        glass: { light: 'rgba(255,255,255,0.85)', dark: 'rgba(30,28,26,0.85)' },
        genz: {
          lavender: '#e8e0f0',
          mint: '#dae8e2',
          peach: '#f0e0da',
          sky: '#dce4f0',
          butter: '#f2ede0',
        },
      },
      maxWidth: { phone: '430px' },
      borderRadius: {
        '2xl': '1rem', '3xl': '1.25rem', '4xl': '1.5rem',
        '5xl': '2rem', '6xl': '2.5rem',
      },
      boxShadow: {
        'xs': '0 1px 2px rgba(0,0,0,0.03)',
        'sm': '0 2px 8px rgba(0,0,0,0.04)',
        'md': '0 4px 16px rgba(0,0,0,0.05)',
        'lg': '0 8px 32px rgba(0,0,0,0.06)',
      },
      animation: {
        'float-in': 'floatIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'breathe': 'breathe 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
