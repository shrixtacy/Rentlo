export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#DBFA52',
        'primary-soft': '#E9F8B0',
        background: '#F4F4EE',
        surface: '#FFFFFF',
        dark: '#111311',
        'dark-soft': '#1B1E1B',
        muted: '#6B6E68',
        border: '#E5E5DD',
        success: '#16A34A',
        warning: '#F59E0B',
        error: '#DC2626',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        inter: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        card: '0 8px 28px -10px rgba(17, 19, 17, 0.08)',
        pill: '0 12px 32px -8px rgba(17, 19, 17, 0.16)',
      },
    },
  },
  plugins: [],
};
