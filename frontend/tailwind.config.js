/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#f97316', // Orange 500
          hover: '#ea580c',   // Orange 600
          foreground: '#ffffff',
        },
        background: '#020617', // Slate 950 (Rich Black)
        surface: '#0f172a',    // Slate 900
        muted: '#94a3b8',      // Slate 400
      }
    },
  },
  plugins: [],
}
