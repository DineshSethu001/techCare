import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      xs: '400px',
      ...defaultTheme.screens,
    },
    extend: {
      colors: {
        navy: {
          DEFAULT: '#081329', // header, hero, dark sections
          deep: '#060E20', // footer
          card: '#0F1F40', // cards on navy
          line: '#1F3560', // borders on navy
        },
        primary: {
          DEFAULT: '#1F66F0', // buttons
          hover: '#1A56CC',
          text: '#1F55C8', // blue text on white
          light: '#E8F0FF', // light blue fill
        },
        page: '#F3F6FB',
        line: '#E3E8F2',
        ink: '#0B1426',
        muted: {
          DEFAULT: '#4C5872',
          soft: '#5A6782',
        },
        onnavy: {
          DEFAULT: '#E8EEFA',
          muted: '#B9C7E2',
        },
        success: { DEFAULT: '#15803D', bg: '#DCFCE7' },
        warning: { DEFAULT: '#92400E', bg: '#FEF3C7' },
        danger: { DEFAULT: '#B91C1C', bg: '#FEE2E2' },
      },
      fontFamily: {
        display: ['"Space Grotesk"', ...defaultTheme.fontFamily.sans],
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
      },
      borderRadius: {
        card: '16px',
        'card-lg': '20px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(11, 20, 38, 0.04)',
        lift: '0 16px 32px -12px rgba(8, 19, 41, 0.18), 0 4px 8px -4px rgba(8, 19, 41, 0.08)',
        focus: '0 0 0 3px rgba(31, 102, 240, 0.35)',
      },
      backgroundImage: {
        'hero-glow':
          'radial-gradient(closest-side, rgba(31, 102, 240, 0.45), rgba(31, 102, 240, 0.12) 55%, transparent 75%)',
      },
      minHeight: { touch: '44px' },
      minWidth: { touch: '44px' },
      transitionTimingFunction: { 'out-soft': 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
