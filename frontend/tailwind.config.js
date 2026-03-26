/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#8e9eab',
        'brand-warm': '#e6b8af',
        'brand-bg': '#fdfbfb'
      }
    },
  },
  plugins: [],
}
