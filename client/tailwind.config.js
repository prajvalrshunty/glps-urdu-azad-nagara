/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef7f2',
          100: '#d5ece0',
          200: '#aed9c3',
          300: '#7abfa0',
          400: '#459e7a',
          500: '#257d5b',
          600: '#196347',
          700: '#144f3a',
          800: '#113f30',
          900: '#0f3428',
          950: '#071d16',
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
          dark: '#0f1714',
          darkCard: '#16211d',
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
