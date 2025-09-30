export interface Theme {
  colors: {
    primary: Record<number, string>;
    secondary: Record<number, string>;
    accent: Record<number, string>;
    neutral: Record<number, string>;
    success: Record<number, string>;
    warning: Record<number, string>;
    error: Record<number, string>;
    info: Record<number, string>;
  };
  gradients: {
    primary: string;
    secondary: string;
    accent: string;
    surface: string;
    glass: string;
  };
  shadows: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
    inner: string;
    glow: string;
  };
  blur: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  animation: {
    spring: string;
    smooth: string;
    bounce: string;
  };
}

export const lightTheme: Theme = {
  colors: {
    primary: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
    },
    secondary: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
    },
    accent: {
      50: '#fdf4ff',
      100: '#fae8ff',
      200: '#f5d0fe',
      300: '#f0abfc',
      400: '#e879f9',
      500: '#d946ef',
      600: '#c026d3',
      700: '#a21caf',
      800: '#86198f',
      900: '#701a75',
    },
    neutral: {
      50: '#fafafa',
      100: '#f5f5f5',
      200: '#e5e5e5',
      300: '#d4d4d4',
      400: '#a3a3a3',
      500: '#737373',
      600: '#525252',
      700: '#404040',
      800: '#262626',
      900: '#171717',
    },
    success: {
      50: '#f0fdf4',
      100: '#dcfce7',
      200: '#bbf7d0',
      300: '#86efac',
      400: '#4ade80',
      500: '#22c55e',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d',
    },
    warning: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f',
    },
    error: {
      50: '#fef2f2',
      100: '#fee2e2',
      200: '#fecaca',
      300: '#fca5a5',
      400: '#f87171',
      500: '#ef4444',
      600: '#dc2626',
      700: '#b91c1c',
      800: '#991b1b',
      900: '#7f1d1d',
    },
    info: {
      50: '#ecfeff',
      100: '#cffafe',
      200: '#a5f3fc',
      300: '#67e8f9',
      400: '#22d3ee',
      500: '#06b6d4',
      600: '#0891b2',
      700: '#0e7490',
      800: '#155e75',
      900: '#164e63',
    },
  },
  gradients: {
    primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    secondary: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    accent: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    surface: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    glass: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
    glow: '0 0 20px rgba(59, 130, 246, 0.15)',
  },
  blur: {
    sm: 'blur(4px)',
    md: 'blur(8px)',
    lg: 'blur(16px)',
    xl: 'blur(24px)',
  },
  animation: {
    spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
};

export const darkTheme: Theme = {
  colors: {
    primary: {
      50: '#1e3a8a',
      100: '#1e40af',
      200: '#1d4ed8',
      300: '#2563eb',
      400: '#3b82f6',
      500: '#60a5fa',
      600: '#93c5fd',
      700: '#bfdbfe',
      800: '#dbeafe',
      900: '#eff6ff',
    },
    secondary: {
      50: '#0f172a',
      100: '#1e293b',
      200: '#334155',
      300: '#475569',
      400: '#64748b',
      500: '#94a3b8',
      600: '#cbd5e1',
      700: '#e2e8f0',
      800: '#f1f5f9',
      900: '#f8fafc',
    },
    accent: {
      50: '#701a75',
      100: '#86198f',
      200: '#a21caf',
      300: '#c026d3',
      400: '#d946ef',
      500: '#e879f9',
      600: '#f0abfc',
      700: '#f5d0fe',
      800: '#fae8ff',
      900: '#fdf4ff',
    },
    neutral: {
      50: '#171717',
      100: '#262626',
      200: '#404040',
      300: '#525252',
      400: '#737373',
      500: '#a3a3a3',
      600: '#d4d4d4',
      700: '#e5e5e5',
      800: '#f5f5f5',
      900: '#fafafa',
    },
    success: {
      50: '#14532d',
      100: '#166534',
      200: '#15803d',
      300: '#16a34a',
      400: '#22c55e',
      500: '#4ade80',
      600: '#86efac',
      700: '#bbf7d0',
      800: '#dcfce7',
      900: '#f0fdf4',
    },
    warning: {
      50: '#78350f',
      100: '#92400e',
      200: '#b45309',
      300: '#d97706',
      400: '#f59e0b',
      500: '#fbbf24',
      600: '#fcd34d',
      700: '#fde68a',
      800: '#fef3c7',
      900: '#fffbeb',
    },
    error: {
      50: '#7f1d1d',
      100: '#991b1b',
      200: '#b91c1c',
      300: '#dc2626',
      400: '#ef4444',
      500: '#f87171',
      600: '#fca5a5',
      700: '#fecaca',
      800: '#fee2e2',
      900: '#fef2f2',
    },
    info: {
      50: '#164e63',
      100: '#155e75',
      200: '#0e7490',
      300: '#0891b2',
      400: '#06b6d4',
      500: '#22d3ee',
      600: '#67e8f9',
      700: '#a5f3fc',
      800: '#cffafe',
      900: '#ecfeff',
    },
  },
  gradients: {
    primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    secondary: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    accent: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    surface: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.8) 100%)',
    glass: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.3)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -1px rgba(0, 0, 0, 0.3)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.3)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 10px 10px -5px rgba(0, 0, 0, 0.3)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.3)',
    glow: '0 0 20px rgba(59, 130, 246, 0.3)',
  },
  blur: {
    sm: 'blur(4px)',
    md: 'blur(8px)',
    lg: 'blur(16px)',
    xl: 'blur(24px)',
  },
  animation: {
    spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
};

// Theme utilities
export const getTheme = (isDark: boolean): Theme => isDark ? darkTheme : lightTheme;

export const createGlassmorphism = (isDark: boolean) => ({
  background: isDark
    ? 'rgba(15, 23, 42, 0.7)'
    : 'rgba(255, 255, 255, 0.7)',
  backdropFilter: 'blur(20px)',
  border: isDark
    ? '1px solid rgba(148, 163, 184, 0.1)'
    : '1px solid rgba(148, 163, 184, 0.2)',
});

export const createNeumorphism = (isDark: boolean) => ({
  background: isDark ? '#1e293b' : '#f8fafc',
  boxShadow: isDark
    ? '8px 8px 16px #0f1419, -8px -8px 16px #2d3748'
    : '8px 8px 16px #d1d5db, -8px -8px 16px #ffffff',
});

// CSS custom properties for theme switching
export const getCSSCustomProperties = (theme: Theme) => ({
  '--color-primary-50': theme.colors.primary[50],
  '--color-primary-100': theme.colors.primary[100],
  '--color-primary-200': theme.colors.primary[200],
  '--color-primary-300': theme.colors.primary[300],
  '--color-primary-400': theme.colors.primary[400],
  '--color-primary-500': theme.colors.primary[500],
  '--color-primary-600': theme.colors.primary[600],
  '--color-primary-700': theme.colors.primary[700],
  '--color-primary-800': theme.colors.primary[800],
  '--color-primary-900': theme.colors.primary[900],

  '--gradient-primary': theme.gradients.primary,
  '--gradient-secondary': theme.gradients.secondary,
  '--gradient-accent': theme.gradients.accent,
  '--gradient-surface': theme.gradients.surface,
  '--gradient-glass': theme.gradients.glass,

  '--shadow-sm': theme.shadows.sm,
  '--shadow-md': theme.shadows.md,
  '--shadow-lg': theme.shadows.lg,
  '--shadow-xl': theme.shadows.xl,
  '--shadow-inner': theme.shadows.inner,
  '--shadow-glow': theme.shadows.glow,

  '--blur-sm': theme.blur.sm,
  '--blur-md': theme.blur.md,
  '--blur-lg': theme.blur.lg,
  '--blur-xl': theme.blur.xl,

  '--animation-spring': theme.animation.spring,
  '--animation-smooth': theme.animation.smooth,
  '--animation-bounce': theme.animation.bounce,
});

// Priority colors
export const priorityColors = {
  critical: {
    light: { bg: '#fef2f2', text: '#dc2626', border: '#fca5a5' },
    dark: { bg: 'rgba(220, 38, 38, 0.1)', text: '#f87171', border: '#dc2626' },
  },
  high: {
    light: { bg: '#fffbeb', text: '#d97706', border: '#fcd34d' },
    dark: { bg: 'rgba(217, 119, 6, 0.1)', text: '#fbbf24', border: '#d97706' },
  },
  medium: {
    light: { bg: '#eff6ff', text: '#2563eb', border: '#93c5fd' },
    dark: { bg: 'rgba(37, 99, 235, 0.1)', text: '#60a5fa', border: '#2563eb' },
  },
  low: {
    light: { bg: '#f0fdf4', text: '#16a34a', border: '#86efac' },
    dark: { bg: 'rgba(22, 163, 74, 0.1)', text: '#4ade80', border: '#16a34a' },
  },
};

// Status colors
export const statusColors = {
  pending: {
    light: { bg: '#f1f5f9', text: '#64748b', border: '#cbd5e1' },
    dark: { bg: 'rgba(100, 116, 139, 0.1)', text: '#94a3b8', border: '#64748b' },
  },
  in_progress: {
    light: { bg: '#fef3c7', text: '#d97706', border: '#fcd34d' },
    dark: { bg: 'rgba(217, 119, 6, 0.1)', text: '#fbbf24', border: '#d97706' },
  },
  completed: {
    light: { bg: '#dcfce7', text: '#16a34a', border: '#86efac' },
    dark: { bg: 'rgba(22, 163, 74, 0.1)', text: '#4ade80', border: '#16a34a' },
  },
  cancelled: {
    light: { bg: '#fee2e2', text: '#dc2626', border: '#fca5a5' },
    dark: { bg: 'rgba(220, 38, 38, 0.1)', text: '#f87171', border: '#dc2626' },
  },
};

// Viewport and container constraints
export const layoutConstraints = {
  maxWidth: {
    xs: '320px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
    '3xl': '1792px',
  },
  minHeight: {
    screen: '100vh',
    content: '400px',
    section: '200px',
  },
  breakpoints: {
    xs: '320px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  sidebar: {
    expanded: '288px', // w-72
    collapsed: '80px', // w-20
    transition: '300ms',
  },
  header: {
    height: '64px', // h-16
    zIndex: 20,
  },
  container: {
    padding: {
      xs: '1rem',
      sm: '1.5rem',
      md: '2rem',
      lg: '2.5rem',
      xl: '3rem',
    },
    maxWidth: '1400px',
  },
};

// CSS Grid and Flexbox utilities
export const layoutUtilities = {
  grid: {
    responsive: {
      cols1: 'grid-cols-1',
      cols2: 'sm:grid-cols-2',
      cols3: 'lg:grid-cols-3',
      cols4: 'xl:grid-cols-4',
      cols5: '2xl:grid-cols-5',
    },
    gaps: {
      sm: 'gap-4',
      md: 'gap-6',
      lg: 'gap-8',
    },
  },
  flex: {
    center: 'flex items-center justify-center',
    between: 'flex items-center justify-between',
    start: 'flex items-start',
    column: 'flex flex-col',
  },
  spacing: {
    section: 'space-y-6',
    component: 'space-y-4',
    element: 'space-y-2',
  },
};

// Animation presets
export const animationPresets = {
  slideInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  },
  slideInRight: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
  },
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  springBounce: {
    type: 'spring',
    damping: 15,
    stiffness: 300,
  },
  smoothTransition: {
    type: 'tween',
    ease: 'easeInOut',
    duration: 0.3,
  },
};