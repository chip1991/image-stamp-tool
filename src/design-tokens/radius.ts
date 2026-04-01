/**
 * 圆角系统 Token
 */

// 基础圆角 - Web和Mobile共用
export const radius = {
  none: '0',
  sm: 'calc(var(--radius, 0.5rem) - 0.25rem)',
  md: 'var(--radius, 0.5rem)',
  lg: 'calc(var(--radius, 0.5rem) + 0.25rem)',
  xl: 'calc(var(--radius, 0.5rem) + 0.5rem)',
  '2xl': 'calc(var(--radius, 0.5rem) + 0.75rem)',
  '3xl': 'calc(var(--radius, 0.5rem) + 1rem)',
  full: '9999px',
};

// 移动端特定圆角
export const mobileRadius = {
  button: '0.75rem',
  card: '1rem',
  sheet: '1.5rem 1.5rem 0 0',
  modal: '1.5rem',
};
