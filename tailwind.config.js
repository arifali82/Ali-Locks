/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#05060d',
        card: '#101828',
        elevated: '#16203a',
        input: '#0d1628',
        border1: '#1e2c47',
        violet: '#8b5cf6',
        violetBright: '#a78bfa',
        pink1: '#ec4899',
        green1: '#10b981',
        amber1: '#f59e0b',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};