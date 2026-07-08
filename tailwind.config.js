/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#061320',
          900: '#0F2A43',
          800: '#12365A',
          700: '#1B4772',
          600: '#255A8A',
          500: '#3D72A3',
          100: '#E6ECF2',
        },
        accent: {
          orange: '#F26A21',
          'orange-hover': '#D95816',
          'orange-dark': '#B8450F',
          'orange-light': '#FDF0E9',
        },
        alert: {
          red: '#D32F2F',
          'red-light': '#FFEBEE',
          'red-border': '#FFCDD2',
        },
        bg: {
          light: '#F5F7FA',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
