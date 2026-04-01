/**
 * 响应式断点系统 Token
 */

// 断点定义
export const breakpoints = {
  xs: 0,
  sm: 375,
  md: 414,
  lg: 768,
  xl: 1024,
  '2xl': 1280,
};

// 断点名称
export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

// 断点媒体查询
export const mediaQueries = {
  xs: `@media (min-width: ${breakpoints.xs}px)`,
  sm: `@media (min-width: ${breakpoints.sm}px)`,
  md: `@media (min-width: ${breakpoints.md}px)`,
  lg: `@media (min-width: ${breakpoints.lg}px)`,
  xl: `@media (min-width: ${breakpoints.xl}px)`,
  '2xl': `@media (min-width: ${breakpoints['2xl']}px)`,
};

// 断点最大宽度
export const maxWidthQueries = {
  xs: `@media (max-width: ${breakpoints.sm - 1}px)`,
  sm: `@media (max-width: ${breakpoints.md - 1}px)`,
  md: `@media (max-width: ${breakpoints.lg - 1}px)`,
  lg: `@media (max-width: ${breakpoints.xl - 1}px)`,
  xl: `@media (max-width: ${breakpoints['2xl'] - 1}px)`,
};
