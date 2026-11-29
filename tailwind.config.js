/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        shadow: {
          offwhite: '#F4F5F3',
          grey: '#E5E9ED',
          border: '#D3DAE2',
          navy: '#34465D',
          navyDark: '#233142',
          steel: '#6686A8',
          softBlue: '#EAF0F6',
          cyan: '#62BFCB',
          cyanGlow: '#80DEEA',
          safe: '#239B62',
          safeLight: '#E8F5E9',
          danger: '#DC4545',
          dangerLight: '#FFEBEE',
          warning: '#D99A32',
          warningLight: '#FFF8E1',
          info: '#2A7BB5',
          infoLight: '#E3F2FD'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(52, 70, 93, 0.08)',
        'glass-hover': '0 12px 40px 0 rgba(52, 70, 93, 0.12)',
        'glow-cyan': '0 0 20px rgba(98, 191, 203, 0.45)',
        'glow-danger': '0 0 24px rgba(220, 69, 69, 0.55)',
        'glow-safe': '0 0 20px rgba(35, 155, 98, 0.45)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'radar-sweep': 'radarSweep 4s linear infinite',
        'ping-slow': 'ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      keyframes: {
        radarSweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      }
    },
  },
  plugins: [],
}
