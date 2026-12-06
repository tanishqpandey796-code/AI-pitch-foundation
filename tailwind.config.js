/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#173B68',
          hover: '#122F53',
          light: '#EBF1F8',
        },
        secondary: {
          DEFAULT: '#14B8A6',
          hover: '#0D9488',
          light: '#E6F8F6',
        },
        background: '#F7F9FC',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#172033',
          secondary: '#64748B',
        },
        border: '#E5EAF1',
        success: {
          DEFAULT: '#16A34A',
          light: '#DCFCE7',
        },
        error: {
          DEFAULT: '#DC2626',
          light: '#FEE2E2',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(23, 32, 51, 0.05), 0 1px 2px -1px rgba(23, 32, 51, 0.04)',
        elevated: '0 10px 25px -5px rgba(23, 32, 51, 0.08), 0 8px 10px -6px rgba(23, 32, 51, 0.04)',
      },
    },
  },
  plugins: [],
};
