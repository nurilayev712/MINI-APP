/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'monospace'],
      },
      colors: {
        surface: {
          base: '#11151C',
          elevated: '#1A212C',
          border: '#2A3341',
        },
        ink: {
          primary: '#EDEFF3',
          secondary: '#8A94A6',
        },
        accent: {
          DEFAULT: '#4FD1C5',
        },
        status: {
          safe: '#34D399',
          warning: '#F5B544',
          danger: '#F2545B',
        }
      },
      borderRadius: {
        hero: '20px',
      }
    },
  },
  plugins: [],
}
