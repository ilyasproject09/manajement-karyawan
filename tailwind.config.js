/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'ui-sans-system', 'system-ui', 'sans-serif'] },
      boxShadow: { soft: '0 10px 40px -12px rgba(2,132,199,0.18)', card: '0 2px 16px rgba(15,23,42,0.06)' },
    },
  },
  plugins: [],
};
