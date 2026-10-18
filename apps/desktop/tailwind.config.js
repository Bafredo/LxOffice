/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        word: {
          blue: '#185abd',
          'blue-dark': '#104a9b',
          'blue-hover': '#134794',
          'blue-light': '#e8f0fe',
          backstage: '#104a9b',
        },
        fluent: {
          neutral: '#242424',
          secondary: '#616161',
          tertiary: '#707070',
          border: '#e0e0e0',
          'border-subtle': '#edebe9',
          surface: '#f3f2f1',
          hover: '#edebe9',
          active: '#e5e5e5',
          selected: '#c7e0f4',
        },
      },
      fontFamily: {
        fluent: ['"Segoe UI"', '-apple-system', 'BlinkMacSystemFont', 'Roboto', 'sans-serif'],
        aptos: ['Aptos', '"Segoe UI"', 'sans-serif'],
      },
      boxShadow: {
        page: '0 4px 12px rgba(0, 0, 0, 0.15), 0 0 1px rgba(0, 0, 0, 0.1)',
        ribbon: '0 2px 4px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
};
