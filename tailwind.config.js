/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'bg-base':     '#0F0E0D',
        'bg-surface':  '#1A1917',
        'bg-elevated': '#242220',
        accent:        '#F5A623',
        'text-primary':   '#F0EDE8',
        'text-secondary': '#8C8580',
        'text-disabled':  '#4A4744',
        'skip-red':    '#E05252',
        'maybe-blue':  '#6B8CFF',
        'border-dim':  '#2E2B28',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans:    ['DM Sans', 'sans-serif'],
        mono:    ['DM Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
