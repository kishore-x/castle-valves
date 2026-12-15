/** @type {import('tailwindcss').Config} */
// Palette mapped to Shivam Cast "Design system v2":
// deep-navy sidebar, white canvas, black primary actions, red accent.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0f2747',
          sidebar: '#0f2747',
          deep: '#0b1d37',
          700: '#1f3d66',
          800: '#1d3a63',
        },
        brand: {
          blue: '#1d3a63',
          green: '#14804a',
          orange: '#946200',
          purple: '#5b45c9',
          cyan: '#0e7490',
          red: '#e53935',
        },
        ink: {
          DEFAULT: '#111111',
          soft: '#4a4f57',
        },
        canvas: '#f5f6f8',
        hair: '#e4e6ea',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.03)',
        pop: '0 12px 32px rgba(17,17,18,0.18)',
      },
      fontSize: {
        '2xs': '0.69rem',
      },
      borderRadius: {
        DEFAULT: '6px',
      },
    },
  },
  plugins: [],
}
