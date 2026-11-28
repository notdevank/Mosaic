/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        warm: {
          bg: '#F7F5F0',
          'bg-dark': '#0B0B0C',
          card: '#FFFFFF',
          'card-dark': '#141416',
          border: '#E5E1D6',
          'border-dark': '#27272A',
          subtle: '#EFECE4',
          'subtle-dark': '#1C1C1F',
        },
        sage: {
          50: '#F4F6F2',
          100: '#E6EAE1',
          200: '#CFD7C8',
          300: '#9BB088',
          400: '#849274',
          500: '#5E6B50',
          600: '#4C5840',
          700: '#3B4532',
        },
        primary: {
          text: '#181816',
          'text-dark': '#F4F4F5',
          secondary: '#5E5D57',
          'secondary-dark': '#A1A1AA',
        }
      },
      fontFamily: {
        sans: ['Onest', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['"Bricolage Grotesque"', 'Onest', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Onest', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(24, 24, 22, 0.04)',
        'elevated': '0 12px 32px -8px rgba(24, 24, 22, 0.14), 0 2px 6px -1px rgba(24, 24, 22, 0.06)',
      }
    },
  },
  plugins: [],
};
