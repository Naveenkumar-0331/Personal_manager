/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Playful theme: existing colour names are remapped so every screen picks it up.
        teal: { 50: '#f2eeff', 100: '#e5dcff', 200: '#cdbdff', 300: '#b29bff', 400: '#9a7bff', 500: '#7a4dfa', 600: '#5a2be0', 700: '#4a1fc2', 800: '#3b1a99', 900: '#2b1373', 950: '#1e0d52' },
        stone: { 50: '#fff9ee', 100: '#fdefd3', 200: '#e9dcc4', 300: '#cfc3b8', 400: '#766e96', 500: '#625a85', 600: '#4a426f', 700: '#383060', 800: '#2c2354', 900: '#1f1647', 950: '#140f2a' },
        indigo: { 50: '#f2eeff', 100: '#e5dcff', 200: '#cdbdff', 300: '#b29bff', 400: '#9a7bff', 500: '#7a4dfa', 600: '#5a2be0', 700: '#4a1fc2', 800: '#3b1a99', 900: '#2b1373', 950: '#1e0d52' },
        purple: { 50: '#f7eeff', 100: '#eedcff', 200: '#dcbcff', 300: '#c792ff', 400: '#ad63f5', 500: '#953be8', 600: '#7c22cf', 700: '#661aab', 800: '#511688', 900: '#3d1267', 950: '#280a47' },
        ink: '#1f1647',
        cream: '#fff6e5',
        sunny: '#ffc93c',
        coral: '#ff8a6b',
        mint: '#2ed3a0',
        sky2: '#9fdcff',
        lilac: '#c9b8ff',
      },
      spacing: { 13: '3.25rem' },
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        display: ['"Baloo 2"', 'Nunito', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
