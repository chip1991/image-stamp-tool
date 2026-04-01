/**
 * 色彩系统 Token
 * Web和Mobile共用的语义化色彩
 */

// 语义化色彩 - Web和Mobile完全一致
export const colors = {
  background: {
    DEFAULT: 'var(--background)',
    subtle: 'var(--muted)',
    card: 'var(--card)',
    popover: 'var(--popover)',
  },
  foreground: {
    DEFAULT: 'var(--foreground)',
    muted: 'var(--muted-foreground)',
  },
  primary: {
    DEFAULT: 'rgb(var(--primary))',
    foreground: 'rgb(var(--primary-foreground))',
  },
  secondary: {
    DEFAULT: 'var(--secondary)',
    foreground: 'var(--secondary-foreground)',
  },
  destructive: {
    DEFAULT: 'var(--destructive)',
    foreground: 'var(--destructive-foreground)',
  },
  muted: {
    DEFAULT: 'var(--muted)',
    foreground: 'var(--muted-foreground)',
  },
  accent: {
    DEFAULT: 'var(--accent)',
    foreground: 'var(--accent-foreground)',
  },
  border: 'var(--border)',
  input: 'var(--input)',
  ring: 'var(--ring)',
};

// 主题色预设 - 与现有ThemeContext保持一致
export const themeColors = {
  blue: '#2563eb',
  purple: '#7c3aed',
  green: '#16a34a',
  orange: '#ea580c',
  red: '#dc2626',
  slate: '#475569',
};

// 移动端扩展的平台特定色彩
export const mobileColors = {
  // iOS特定的毛玻璃效果
  ios: {
    blurUltraThin: 'rgba(255, 255, 255, 0.1)',
    blurThin: 'rgba(255, 255, 255, 0.2)',
    blurRegular: 'rgba(255, 255, 255, 0.3)',
    blurThick: 'rgba(255, 255, 255, 0.5)',
  },
  // Android特定的色彩
  android: {
    ripple: 'rgba(0, 0, 0, 0.1)',
    rippleLight: 'rgba(0, 0, 0, 0.05)',
  },
};
