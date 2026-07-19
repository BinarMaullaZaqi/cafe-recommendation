/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fbf7f4',
          100: '#f6ece5',
          200: '#edd9cc',
          300: '#dfbda7',
          400: '#cd987a',
          500: '#c07e5c',
          600: '#b2684b',
          700: '#94523d',
          800: '#774335',
          900: '#61392e',
          950: '#341c17',
        }
      }
    },
  },
  plugins: [],
}
