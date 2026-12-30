/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rapido: {
          yellow: '#FFD300',
          dark: '#111111',
          gray: '#F4F4F4'
        }
      }
    },
  },
  plugins: [],
}
