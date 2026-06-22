/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // accent da marca WMS (consistencia com o app mobile)
        marca: {
          DEFAULT: '#1565C0',
          dark: '#0D47A1',
          light: '#E3F2FD',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
