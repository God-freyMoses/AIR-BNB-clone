/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Airbnb Brand Colors
        'airbnb-red': '#CC2D4A',
        'airbnb-pink': '#FF385C',
        'airbnb-blue': '#4153F5',
        
        // Neutral Colors
        'gray': {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#1F2937',
          900: '#111827',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        '2xs': '0.625rem', // 10px
        '3xl': '1.875rem', // 30px
        '4xl': '2.25rem',  // 36px
        '5xl': '3rem',     // 48px
      },
      lineHeight: {
        'tighter': '1.1',
        'snug': '1.375',
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(31, 41, 55, 0.05)',
        'base': '0 1px 2px 0 rgba(31, 41, 55, 0.08)',
        'md': '0 4px 6px -1px rgba(31, 41, 55, 0.1), 0 2px 4px -1px rgba(31, 41, 55, 0.06)',
        'lg': '0 10px 15px -3px rgba(31, 41, 55, 0.1), 0 4px 6px -2px rgba(31, 41, 55, 0.05)',
        'card': '0 6px 16px rgba(0, 0, 0, 0.12), 0 0 2px rgba(0, 0, 0, 0.04)',
        'hover': '0 6px 20px rgba(0, 0, 0, 0.2)',
        'border': 'inset 0px -1px 0px 0px rgba(243, 244, 246, 1)',
      },
      borderRadius: {
        'sm': '2px',
        'DEFAULT': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '24px',
        'full': '9999px',
      },
      spacing: {
        '18': '4.5rem',  // 72px
        '88': '22rem',   // 352px
        '128': '32rem',  // 512px
      },
      transitionDuration: {
        'fast': '100ms',
        'base': '200ms',
        'slow': '300ms',
      },
      zIndex: {
        'dropdown': 100,
        'sticky': 200,
        'modal': 300,
        'tooltip': 400,
        'toast': 500,
      },
    },
  },
  plugins: [],
}
