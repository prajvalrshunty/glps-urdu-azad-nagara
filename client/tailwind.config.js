/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f5f5',
          100: '#e5e5e5',
          200: '#d4d4d4',
          300: '#a3a3a3',
          400: '#737373',
          500: '#404040',
          600: '#262626',
          700: '#171717',
          800: '#111111',
          900: '#0a0a0a',
          950: '#050505',
        },
        gold: {
          50: '#fbf8eb',
          100: '#f5eccb',
          200: '#ecd799',
          300: '#e0bc5f',
          400: '#d4a135',
          500: '#be8823',
          600: '#a26b1b',
          700: '#824f19',
          800: '#6c401b',
          900: '#5b361b',
          950: '#351b0c',
        },
        surface: {
          light: '#faf8f3',
          card: '#ffffff',
          dark: '#09090b',
          darkCard: '#141414',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Kannada', 'system-ui', 'sans-serif'],
        urduHeading: ['"Noto Nastaliq Urdu"', '"Noto Naskh Arabic"', 'serif'],
        urduBody: ['"Noto Naskh Arabic"', 'Inter', 'sans-serif'],
        kannada: ['"Noto Sans Kannada"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
