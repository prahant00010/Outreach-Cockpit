/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#0e0e11',
        cardBg: '#16161a',
        borderColor: '#24262c',
        accentBlue: '#0084ff',
        accentOrange: '#ff9500',
        accentGreen: '#10b981',
        textMuted: '#9ca3af',
      }
    },
  },
  plugins: [],
}
