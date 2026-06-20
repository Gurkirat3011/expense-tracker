/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT:'#6366f1', dark:'#4f46e5' },
        income:  '#10b981',
        expense: '#f43f5e',
      },
      fontFamily: { sans: ['Inter','sans-serif'] },
      animation: {
        'fade-in':    'fadeIn 0.3s ease',
        'slide-up':   'slideUp 0.3s ease',
        'pulse-soft': 'pulse 2s infinite',
      },
      keyframes: {
        fadeIn:  { from:{ opacity:0 },          to:{ opacity:1 } },
        slideUp: { from:{ transform:'translateY(16px)', opacity:0 }, to:{ transform:'translateY(0)', opacity:1 } },
      }
    }
  },
  plugins: []
}
