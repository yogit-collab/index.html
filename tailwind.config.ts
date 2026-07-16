import type { Config } from 'tailwindcss';

/**
 * Système de design — École les Rosiers
 * -------------------------------------
 * Palette : blancs cassés, vert sauge profond, terracotta douce, doré discret.
 * Typo    : serif élégante (titres) + sans très lisible (corps).
 * Échelle d'espacement généreuse, motifs récurrents documentés dans globals.css.
 */
const config: Config = {
  darkMode: ['class'],
  content: [
    './src/**/*.{ts,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1.25rem',
        sm: '2rem',
        lg: '3rem',
        xl: '4rem',
      },
      screens: {
        '2xl': '1280px',
      },
    },
    extend: {
      colors: {
        // Tokens sémantiques (mappés sur des variables CSS pour le thème/RTL)
        cream: {
          DEFAULT: 'hsl(var(--cream))',
          50: 'hsl(40 40% 98%)',
          100: 'hsl(40 33% 96%)',
          200: 'hsl(38 30% 92%)',
        },
        sage: {
          50: 'hsl(140 20% 96%)',
          100: 'hsl(142 18% 90%)',
          200: 'hsl(144 16% 80%)',
          300: 'hsl(146 15% 66%)',
          400: 'hsl(148 16% 52%)',
          500: 'hsl(150 20% 40%)',
          600: 'hsl(152 24% 32%)',
          700: 'hsl(154 28% 25%)',
          800: 'hsl(156 30% 19%)',
          900: 'hsl(158 32% 14%)',
          DEFAULT: 'hsl(152 24% 32%)',
        },
        terracotta: {
          50: 'hsl(18 60% 96%)',
          100: 'hsl(18 55% 91%)',
          200: 'hsl(17 50% 82%)',
          300: 'hsl(16 48% 72%)',
          400: 'hsl(15 52% 62%)',
          500: 'hsl(14 55% 54%)',
          600: 'hsl(13 55% 47%)',
          700: 'hsl(12 54% 39%)',
          DEFAULT: 'hsl(14 55% 54%)',
        },
        gold: {
          200: 'hsl(42 55% 80%)',
          300: 'hsl(40 52% 68%)',
          400: 'hsl(38 50% 58%)',
          500: 'hsl(36 48% 50%)',
          DEFAULT: 'hsl(38 50% 58%)',
        },
        ink: {
          DEFAULT: 'hsl(158 18% 14%)',
          soft: 'hsl(155 10% 30%)',
          muted: 'hsl(150 8% 46%)',
        },
        // Tokens shadcn/ui
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        arabic: ['var(--font-arabic)', 'Tajawal', 'sans-serif'],
      },
      fontSize: {
        // Échelle typographique (ratio ~1.25 majeur tierce)
        'display': ['clamp(2.75rem, 6vw, 4.75rem)', { lineHeight: '1.04', letterSpacing: '-0.02em' }],
        'h1': ['clamp(2.25rem, 4.5vw, 3.5rem)', { lineHeight: '1.1', letterSpacing: '-0.015em' }],
        'h2': ['clamp(1.75rem, 3vw, 2.5rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'h3': ['clamp(1.375rem, 2vw, 1.75rem)', { lineHeight: '1.25' }],
        'lead': ['clamp(1.125rem, 1.4vw, 1.375rem)', { lineHeight: '1.6' }],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 8px)',
      },
      boxShadow: {
        'soft': '0 1px 2px hsl(152 24% 20% / 0.04), 0 8px 24px -12px hsl(152 24% 20% / 0.12)',
        'lift': '0 2px 4px hsl(152 24% 20% / 0.05), 0 18px 40px -20px hsl(152 24% 20% / 0.22)',
      },
      maxWidth: {
        prose: '68ch',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'fade-in': 'fade-in 0.9s ease forwards',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
