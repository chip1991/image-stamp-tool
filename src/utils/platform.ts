/**
 * 平台检测工具函数
 * 检测当前运行环境是iOS、Android还是Web
 */

/**
 * 检测是否是iOS设备
 */
export const isIOS = (): boolean => {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as any).MSStream
  );
};

/**
 * 检测是否是Android设备
 */
export const isAndroid = (): boolean => {
  return /Android/.test(navigator.userAgent);
};

/**
 * 检测是否是移动设备
 */
export const isMobile = (): boolean => {
  return isIOS() || isAndroid();
};

/**
 * 获取当前平台类型
 */
export type Platform = 'ios' | 'android' | 'web';

export const getPlatform = (): Platform => {
  if (isIOS()) return 'ios';
  if (isAndroid()) return 'android';
  return 'web';
};

/**
 * 检测是否是iPad
 */
export const isIPad = (): boolean => {
  return (
    /iPad/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
};

/**
 * 检测是否是iPhone
 */
export const isIPhone = (): boolean => {
  return /iPhone/.test(navigator.userAgent);
};

/**
 * 检测是否是桌面端Web
 */
export const isDesktopWeb = (): boolean => {
  return !isMobile();
};

/**
 * 检测是否支持触摸事件
 */
export const supportsTouch = (): boolean => {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
};

/**
 * 获取iOS版本号
 */
export const getIOSVersion = (): string | null => {
  if (!isIOS()) return null;
  const match = navigator.userAgent.match(/OS (\d+)_(\d+)_?(\d+)?/);
  if (match) {
    const [, major, minor, patch] = match;
    return `${major}.${minor}${patch ? '.' + patch : ''}`;
  }
  return null;
};

/**
 * 获取Android版本号
 */
export const getAndroidVersion = (): string | null => {
  if (!isAndroid()) return null;
  const match = navigator.userAgent.match(/Android (\d+)\.?(\d+)?\.?(\d+)?/);
  if (match) {
    const [, major, minor, patch] = match;
    return `${major}${minor ? '.' + minor : ''}${patch ? '.' + patch : ''}`;
  }
  return null;
};
