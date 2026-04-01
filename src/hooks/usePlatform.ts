import { useState, useEffect } from 'react';
import {
  getPlatform,
  isIOS,
  isAndroid,
  isMobile,
  isDesktopWeb,
  type Platform,
} from '@/utils/platform';

interface UsePlatformReturn {
  platform: Platform;
  isIOS: boolean;
  isAndroid: boolean;
  isMobile: boolean;
  isDesktopWeb: boolean;
}

/**
 * 获取当前平台信息的React钩子
 * @returns 平台信息对象
 */
export const usePlatform = (): UsePlatformReturn => {
  const [platform, setPlatform] = useState<Platform>(() => getPlatform());
  const [isIOSState, setIsIOSState] = useState(() => isIOS());
  const [isAndroidState, setIsAndroidState] = useState(() => isAndroid());
  const [isMobileState, setIsMobileState] = useState(() => isMobile());
  const [isDesktopWebState, setIsDesktopWebState] = useState(() =>
    isDesktopWeb()
  );

  useEffect(() => {
    const updatePlatformInfo = () => {
      setPlatform(getPlatform());
      setIsIOSState(isIOS());
      setIsAndroidState(isAndroid());
      setIsMobileState(isMobile());
      setIsDesktopWebState(isDesktopWeb());
    };

    // 监听窗口大小变化，处理iPad横竖屏等情况
    window.addEventListener('resize', updatePlatformInfo);

    return () => {
      window.removeEventListener('resize', updatePlatformInfo);
    };
  }, []);

  return {
    platform,
    isIOS: isIOSState,
    isAndroid: isAndroidState,
    isMobile: isMobileState,
    isDesktopWeb: isDesktopWebState,
  };
};
