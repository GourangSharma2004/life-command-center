/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Depth layers
        base:     '#050B18',
        surface:  '#0A1224',
        elevated: '#0E1830',
        border:   'rgba(255,255,255,0.06)',
        // Accent system
        cyan:   { DEFAULT: '#22D3EE', muted: 'rgba(34,211,238,0.15)', glow: 'rgba(34,211,238,0.25)' },
        violet: { DEFAULT: '#A78BFA', muted: 'rgba(167,139,250,0.15)', glow: 'rgba(167,139,250,0.2)' },
        // Status
        success: { DEFAULT: '#4ADE80', muted: 'rgba(74,222,128,0.15)', glow: 'rgba(74,222,128,0.2)' },
        warning: { DEFAULT: '#FBBF24', muted: 'rgba(251,191,36,0.15)',  glow: 'rgba(251,191,36,0.2)' },
        danger:  { DEFAULT: '#F87171', muted: 'rgba(248,113,113,0.15)', glow: 'rgba(248,113,113,0.2)' },
        // Text hierarchy
        txt: {
          primary:   'rgb(226,232,240)',
          secondary: 'rgb(148,163,184)',
          muted:     'rgba(100,116,139,0.7)',
          ghost:     'rgba(100,116,139,0.4)',
        },
        // Light theme
        'light-base': '#F8FAFC',
        'light-surface': '#FFFFFF',
        'light-elevated': '#F1F5F9',
        'light-border': 'rgba(0,0,0,0.08)',
        'light-txt': {
          primary:   '#1E293B',
          secondary: '#475569',
          muted:     '#64748B',
        },
        'light-accent': {
          cyan:   { DEFAULT: '#06B6D4', muted: 'rgba(6,182,212,0.15)', glow: 'rgba(6,182,212,0.25)' },
          violet: { DEFAULT: '#8B5CF6', muted: 'rgba(139,92,246,0.15)', glow: 'rgba(139,92,246,0.2)' },
        },
        'light-status': {
          success: { DEFAULT: '#16A34A', muted: 'rgba(22,163,74,0.15)', glow: 'rgba(22,163,74,0.2)' },
          warning: { DEFAULT: '#D97706', muted: 'rgba(217,119,6,0.15)',  glow: 'rgba(217,119,6,0.2)' },
          danger:  { DEFAULT: '#DC2626', muted: 'rgba(220,38,38,0.15)', glow: 'rgba(220,38,38,0.2)' },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        'page':    ['24px', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
        'section': ['18px', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
        'card':    ['16px', { lineHeight: '1.4', letterSpacing: '-0.005em', fontWeight: '500' }],
        'label':   ['12px', { lineHeight: '1.4', letterSpacing: '0.05em',  fontWeight: '600' }],
        'meta':    ['11px', { lineHeight: '1.4', letterSpacing: '0.08em',  fontWeight: '500' }],
      },
      boxShadow: {
        'surface': '0 1px 3px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04)',
        'elevated': '0 4px 24px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06)',
        'card': '0 2px 12px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.05)',
        'card-hover': '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)',
        'cyan-glow': '0 0 24px rgba(34,211,238,0.12)',
        'violet-glow': '0 0 24px rgba(167,139,250,0.12)',
        'light-card': '0 4px 24px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.8)',
        'light-elevated': '0 8px 32px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.8)',
      },
      backdropBlur: {
        xs: '4px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { opacity: '1' },
          '50%':       { opacity: '0.5' },
        },
      },
      spacing: {
        'section': '32px',
        'card':    '20px',
        'micro':   '8px',
      },
    },
  },
  plugins: [],
}
