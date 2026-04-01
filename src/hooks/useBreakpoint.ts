import { useState, useEffect, useCallback } from 'react';
import { breakpoints, type Breakpoint } from '@/design-tokens/responsive';

interface UseBreakpointReturn {
  breakpoint: Breakpoint;
  isXs: boolean;
  isSm: boolean;
  isMd: boolean;
  isLg: boolean;
  isXl: boolean;
  is2xl: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  up: (bp: Breakpoint) => boolean;
  down: (bp: Breakpoint) => boolean;
  between: (start: Breakpoint, end: Breakpoint) => boolean;
}

/**
 * 获取当前响应式断点的React钩子
 * @returns 断点信息对象
 */
export const useBreakpoint = (): UseBreakpointReturn => {
  const getCurrentBreakpoint = useCallback((): Breakpoint => {
    const width = typeof window !== 'undefined' ? window.innerWidth : breakpoints.md;
    
    if (width < breakpoints.sm) return 'xs';
    if (width < breakpoints.md) return 'sm';
    if (width < breakpoints.lg) return 'md';
    if (width < breakpoints.xl) return 'lg';
    if (width < breakpoints['2xl']) return 'xl';
    return '2xl';
  }, []);

  const [breakpoint, setBreakpoint] = useState<Breakpoint>(() => getCurrentBreakpoint());

  useEffect(() => {
    const updateBreakpoint = () => {
      setBreakpoint(getCurrentBreakpoint());
    };

    window.addEventListener('resize', updateBreakpoint);
    return () => window.removeEventListener('resize', updateBreakpoint);
  }, [getCurrentBreakpoint]);

  const breakpointIndex: Record<Breakpoint, number> = {
    xs: 0,
    sm: 1,
    md: 2,
    lg: 3,
    xl: 4,
    '2xl': 5,
  };

  const currentIndex = breakpointIndex[breakpoint];

  const up = useCallback((bp: Breakpoint): boolean => {
    return currentIndex >= breakpointIndex[bp];
  }, [currentIndex]);

  const down = useCallback((bp: Breakpoint): boolean => {
    return currentIndex <= breakpointIndex[bp];
  }, [currentIndex]);

  const between = useCallback((start: Breakpoint, end: Breakpoint): boolean => {
    return currentIndex >= breakpointIndex[start] && currentIndex <= breakpointIndex[end];
  }, [currentIndex]);

  return {
    breakpoint,
    isXs: breakpoint === 'xs',
    isSm: breakpoint === 'sm',
    isMd: breakpoint === 'md',
    isLg: breakpoint === 'lg',
    isXl: breakpoint === 'xl',
    is2xl: breakpoint === '2xl',
    isMobile: currentIndex <= breakpointIndex.md,
    isTablet: currentIndex === breakpointIndex.lg,
    isDesktop: currentIndex >= breakpointIndex.xl,
    up,
    down,
    between,
  };
};
