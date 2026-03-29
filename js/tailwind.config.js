/**
 * tailwind.config.js — Configuration Tailwind commune BGD.CLEAN
 * Chargé après le CDN Tailwind dans chaque page.
 * Toutes les animations de toutes les pages sont ici centralisées.
 */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        'bgd-blue': '#366EB6',
        'bgd-cyan': '#6BCADD',
      },
      fontFamily: {
        sans:    ['Inter', 'sans-serif'],
        display: ['Syncopate', 'sans-serif'],
      },
      animation: {
        'fade-in':    'fadeIn 0.3s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.8s ease-out forwards',
        'pop-in':     'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeInUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        popIn: {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    }
  }
};
