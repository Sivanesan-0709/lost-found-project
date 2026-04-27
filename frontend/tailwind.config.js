/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body:    ['"DM Sans"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: { 300:'#7dd3fc', 400:'#38bdf8', 500:'#0ea5e9', 600:'#0284c7', 700:'#0369a1' },
        lost:  { 300:'#fda4af', 400:'#fb7185', 500:'#f43f5e', 600:'#e11d48', 700:'#be123c' },
        found: { 300:'#86efac', 400:'#4ade80', 500:'#22c55e', 600:'#16a34a', 700:'#15803d' },
      },
      keyframes: {
        fadeIn:    { from:{ opacity:0 },                                  to:{ opacity:1 } },
        slideUp:   { from:{ opacity:0, transform:'translateY(20px)' },    to:{ opacity:1, transform:'translateY(0)' } },
        scaleIn:   { from:{ opacity:0, transform:'scale(.93)' },          to:{ opacity:1, transform:'scale(1)' } },
        toastIn:   { from:{ opacity:0, transform:'translateX(110%)' },    to:{ opacity:1, transform:'translateX(0)' } },
        toastOut:  { from:{ opacity:1, transform:'translateX(0)' },       to:{ opacity:0, transform:'translateX(110%)' } },
        shimmer:   { from:{ backgroundPosition:'200% 0' },                to:{ backgroundPosition:'-200% 0' } },
        pulseRing: {
          '0%,100%': { boxShadow:'0 0 0 2px rgba(14,165,233,.5),0 0 20px rgba(14,165,233,.15)' },
          '50%':     { boxShadow:'0 0 0 5px rgba(14,165,233,.25),0 0 36px rgba(14,165,233,.25)' },
        },
        actIn:  { from:{ opacity:0, transform:'translateX(-10px)' }, to:{ opacity:1, transform:'translateX(0)' } },
      },
      animation: {
        'fade-in':   'fadeIn .35s ease-out both',
        'slide-up':  'slideUp .4s ease-out both',
        'scale-in':  'scaleIn .3s cubic-bezier(.34,1.56,.64,1) both',
        'toast-in':  'toastIn .4s cubic-bezier(.34,1.56,.64,1)',
        'toast-out': 'toastOut .3s ease-in forwards',
        'shimmer':   'shimmer 1.6s infinite',
        'pulse-ring':'pulseRing 2.5s infinite',
        'act-in':    'actIn .35s ease-out both',
        'spin':      'spin 1s linear infinite',
      },
    },
  },
  plugins: [],
}
