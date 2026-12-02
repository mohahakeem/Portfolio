/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: 'var(--cream)',
        sand: 'var(--sand)',
        terracotta: 'var(--terracotta)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 16px 48px rgba(41, 35, 31, 0.08)',
      },
    },
  },
  plugins: [],
};
