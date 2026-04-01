import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme = 'dark' | 'light' | 'system';
export type ThemeColor = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'slate';

export const themeColors: Record<ThemeColor, string> = {
  blue: '#2563eb',
  purple: '#7c3aed',
  green: '#16a34a',
  orange: '#ea580c',
  red: '#dc2626',
  slate: '#475569',
};

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? 
    `${parseInt(result[1], 16)} ${parseInt(result[2], 16)} ${parseInt(result[3], 16)}` 
    : '0 0 0';
}

/**
 * 圆角尺度配置
 */
export type RadiusScale = 'none' | 'small' | 'medium' | 'large';

/**
 * 密度配置
 */
export type Density = 'compact' | 'default' | 'comfortable';

/**
 * 平台特定配置
 */
export interface PlatformConfig {
  ios?: {
    blurEffect?: boolean;
  };
  android?: {
    rippleEffect?: boolean;
  };
}

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  defaultColor?: ThemeColor;
  storageKey?: string;
  colorStorageKey?: string;
  watermarkStorageKey?: string;
}

interface ThemeProviderState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  themeColor: ThemeColor;
  setThemeColor: (color: ThemeColor) => void;
  radius: number;
  setRadius: (radius: number) => void;
  scaling: number;
  setScaling: (scaling: number) => void;
  watermarkEnabled: boolean;
  setWatermarkEnabled: (enabled: boolean) => void;
  
  // 新增：圆角尺度配置（向后兼容）
  radiusScale: RadiusScale;
  setRadiusScale: (scale: RadiusScale) => void;
  
  // 新增：密度配置（向后兼容）
  density: Density;
  setDensity: (density: Density) => void;
  
  // 新增：平台特定配置（向后兼容）
  platform: PlatformConfig;
  setPlatform: (config: PlatformConfig) => void;
}

const initialState: ThemeProviderState = {
  theme: 'system',
  setTheme: () => null,
  themeColor: 'purple',
  setThemeColor: () => null,
  radius: 0.5,
  setRadius: () => null,
  scaling: 1,
  setScaling: () => null,
  watermarkEnabled: false,
  setWatermarkEnabled: () => null,
  
  // 新增配置的默认值
  radiusScale: 'medium',
  setRadiusScale: () => null,
  density: 'default',
  setDensity: () => null,
  platform: {
    ios: { blurEffect: true },
    android: { rippleEffect: true },
  },
  setPlatform: () => null,
};

const ThemeContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  defaultColor = 'purple',
  storageKey = 'ui-theme',
  colorStorageKey = 'ui-theme-color',
  radiusStorageKey = 'ui-radius',
  scalingStorageKey = 'ui-scaling',
  watermarkStorageKey = 'ui-watermark-enabled',
  radiusScaleStorageKey = 'ui-radius-scale',
  densityStorageKey = 'ui-density',
  platformStorageKey = 'ui-platform-config',
}: ThemeProviderProps & { 
  radiusStorageKey?: string; 
  scalingStorageKey?: string;
  radiusScaleStorageKey?: string;
  densityStorageKey?: string;
  platformStorageKey?: string;
}) {
  const [theme, setTheme] = useState<Theme>(
    () => {
      if (typeof localStorage !== 'undefined') {
        return (localStorage.getItem(storageKey) as Theme) || defaultTheme;
      }
      return defaultTheme;
    }
  );
  
  const [themeColor, setThemeColor] = useState<ThemeColor>(
    () => {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(colorStorageKey) as ThemeColor;
        if (stored) {
          localStorage.removeItem(colorStorageKey);
        }
      }
      return defaultColor;
    }
  );

  const [radius, setRadius] = useState<number>(
    () => {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(radiusStorageKey);
        return stored ? parseFloat(stored) : 0.5;
      }
      return 0.5;
    }
  );

  const [scaling, setScaling] = useState<number>(
    () => {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(scalingStorageKey);
        return stored ? parseFloat(stored) : 1;
      }
      return 1;
    }
  );

  const [watermarkEnabled, setWatermarkEnabled] = useState<boolean>(
    () => {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(watermarkStorageKey);
        if (stored) {
          localStorage.removeItem(watermarkStorageKey);
        }
      }
      return false;
    }
  );

  // 新增：圆角尺度配置（向后兼容）
  const [radiusScale, setRadiusScale] = useState<RadiusScale>(
    () => {
      if (typeof localStorage !== 'undefined') {
        return (localStorage.getItem(radiusScaleStorageKey) as RadiusScale) || 'medium';
      }
      return 'medium';
    }
  );

  // 新增：密度配置（向后兼容）
  const [density, setDensity] = useState<Density>(
    () => {
      if (typeof localStorage !== 'undefined') {
        return (localStorage.getItem(densityStorageKey) as Density) || 'default';
      }
      return 'default';
    }
  );

  // 新增：平台特定配置（向后兼容）
  const [platform, setPlatform] = useState<PlatformConfig>(
    () => {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(platformStorageKey);
        if (stored) {
          try {
            return JSON.parse(stored);
          } catch {
            // 忽略解析错误，使用默认值
          }
        }
      }
      return {
        ios: { blurEffect: true },
        android: { rippleEffect: true },
      };
    }
  );

  useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
        .matches
        ? 'dark'
        : 'light';

      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme);
  }, [theme]);

  // Listen for system theme changes when in 'system' mode
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = () => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(mediaQuery.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // Helper to adjust color for dark mode (Boost brightness 15%, Reduce saturation via mix)
  function adjustColorForDarkMode(hex: string): string {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return '0 0 0';
    
    let r = parseInt(result[1], 16);
    let g = parseInt(result[2], 16);
    let b = parseInt(result[3], 16);

    // Boost brightness by mixing with white (approx 15%)
    // This naturally desaturates slightly as well
    const mixFactor = 0.15;
    r = Math.round(r + (255 - r) * mixFactor);
    g = Math.round(g + (255 - g) * mixFactor);
    b = Math.round(b + (255 - b) * mixFactor);
    
    return `${r} ${g} ${b}`;
  }

  // Update CSS variable when themeColor or theme changes
  useEffect(() => {
    const root = window.document.documentElement;
    const colorHex = themeColors[themeColor];
    
    // Determine if we are in dark mode
    let isDark = theme === 'dark';
    if (theme === 'system') {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    const rgbValues = isDark ? adjustColorForDarkMode(colorHex) : hexToRgb(colorHex);
    
    root.style.setProperty('--primary', rgbValues);
    root.style.setProperty('--primary-foreground', '255 255 255');
  }, [themeColor, theme]);

  // Listen for system theme changes to update color dynamically if needed
  useEffect(() => {
    if (theme !== 'system') return;
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleColorChange = () => {
        // Re-run color logic when system theme changes
        const colorHex = themeColors[themeColor];
        const isDark = mediaQuery.matches;
        const rgbValues = isDark ? adjustColorForDarkMode(colorHex) : hexToRgb(colorHex);
        const root = window.document.documentElement;
        root.style.setProperty('--primary', rgbValues);
    };

    mediaQuery.addEventListener('change', handleColorChange);
    return () => mediaQuery.removeEventListener('change', handleColorChange);
  }, [theme, themeColor]);

  // Update CSS variable when radius changes
  useEffect(() => {
    const root = window.document.documentElement;
    root.style.setProperty('--radius', `${radius}rem`);
  }, [radius]);

  // Update root font-size when scaling changes
  useEffect(() => {
    const root = window.document.documentElement;
    root.style.fontSize = `${Math.round(scaling * 100)}%`;
  }, [scaling]);

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(storageKey, theme);
      }
      setTheme(theme);
    },
    themeColor,
    setThemeColor: (color: ThemeColor) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(colorStorageKey, color);
      }
      setThemeColor(color);
    },
    radius,
    setRadius: (newRadius: number) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(radiusStorageKey, String(newRadius));
      }
      setRadius(newRadius);
    },
    scaling,
    setScaling: (newScaling: number) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(scalingStorageKey, String(newScaling));
      }
      setScaling(newScaling);
    },
    watermarkEnabled,
    setWatermarkEnabled: (enabled: boolean) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(watermarkStorageKey, String(enabled));
      }
      setWatermarkEnabled(enabled);
    },
    
    // 新增：圆角尺度配置
    radiusScale,
    setRadiusScale: (newScale: RadiusScale) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(radiusScaleStorageKey, newScale);
      }
      setRadiusScale(newScale);
    },
    
    // 新增：密度配置
    density,
    setDensity: (newDensity: Density) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(densityStorageKey, newDensity);
      }
      setDensity(newDensity);
    },
    
    // 新增：平台特定配置
    platform,
    setPlatform: (newConfig: PlatformConfig) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(platformStorageKey, JSON.stringify(newConfig));
      }
      setPlatform(newConfig);
    },
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (context === undefined)
    throw new Error('useTheme must be used within a ThemeProvider');

  return context;
};

