import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff1f0',
          100: '#ffe0db',
          200: '#ffc5bd',
          300: '#ff9f92',
          400: '#ff6b57',
          500: '#f8432a',
          600: '#e5271b',
          700: '#c11e13',
          800: '#9f1d14',
          900: '#841f16',
        },
      },
    },
  },
  plugins: [],
}

export default config
