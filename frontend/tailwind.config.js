/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        primary: '#1E3A8A',
        secondary: '#15803D',
        surface: '#F8FAFC',
        tertiary: '#B45309',
        error: '#B91C1C',
        'on-surface': '#0F172A',
        muted: '#475569',
        outline: '#CBD5E1',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
