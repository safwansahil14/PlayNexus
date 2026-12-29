/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#050508',
          900: '#0a0a0f',
          850: '#0f0f16',
          800: '#14141d',
          750: '#1a1a26',
          700: '#22222f',
          600: '#2d2d3d',
        },
        violet: {
          DEFAULT: '#8b5cf6',
          soft: '#a78bfa',
          deep: '#7c3aed',
        },
        cyan: {
          neon: '#22d3ee',
          soft: '#67e8f9',
        },
      },
      fontFamily: {
        sans: ['Sora', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-glow':
          'radial-gradient(ellipse 60% 50% at 50% -10%, rgba(139,92,246,0.22), transparent), radial-gradient(ellipse 40% 40% at 80% 20%, rgba(34,211,238,0.10), transparent)',
      },
      boxShadow: {
        'glow-violet': '0 0 24px rgba(139, 92, 246, 0.35)',
        'glow-cyan': '0 0 24px rgba(34, 211, 238, 0.3)',
        card: '0 8px 30px rgba(0, 0, 0, 0.45)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s ease-out both',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};
