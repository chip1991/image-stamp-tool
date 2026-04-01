/**
 * 排版系统 Token
 */

// Web端排版
export const typography = {
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem',
  },
  fontWeights: {
    thin: '100',
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  lineHeights: {
    tight: '1.25',
    normal: '1.5',
    relaxed: '1.75',
  },
  letterSpacings: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
  },
};

// 移动端响应式排版
export const mobileTypography = {
  fontSizes: {
    xs: {
      xs: '0.6875rem',
      sm: '0.75rem',
      md: '0.8125rem',
    },
    sm: {
      xs: '0.75rem',
      sm: '0.8125rem',
      md: '0.875rem',
    },
    base: {
      xs: '0.875rem',
      sm: '0.9375rem',
      md: '1rem',
    },
    lg: {
      xs: '1rem',
      sm: '1.0625rem',
      md: '1.125rem',
    },
    xl: {
      xs: '1.125rem',
      sm: '1.1875rem',
      md: '1.25rem',
    },
    '2xl': {
      xs: '1.375rem',
      sm: '1.4375rem',
      md: '1.5rem',
    },
    '3xl': {
      xs: '1.625rem',
      sm: '1.75rem',
      md: '1.875rem',
    },
  },
};
