/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        brand: {
          bg: '#FAF8F3',
          hero: '#E8F1FA',
          card: '#FFFFFF',
          primary: '#28566A',
          primaryHover: '#1E4354',
          heading: '#243447',
          muted: '#64748B',
          border: '#DCE5EE',
        },
      },
      borderRadius: {
        card: '12px',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(36, 52, 71, 0.06), 0 1px 2px -1px rgba(36, 52, 71, 0.04)',
        elevated: '0 8px 24px -4px rgba(36, 52, 71, 0.08), 0 2px 6px -1px rgba(36, 52, 71, 0.04)',
      },
    },
  },
  plugins: [],
};
