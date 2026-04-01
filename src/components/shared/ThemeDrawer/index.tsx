import React from 'react';
import { useTranslation } from 'react-i18next';
import { Drawer } from '@/components/ui/Drawer';
import { useTheme, themeColors, ThemeColor } from '@/contexts/ThemeContext';
import { Moon, Sun, Monitor, Check } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ThemeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ThemeDrawer: React.FC<ThemeDrawerProps> = ({ open, onOpenChange }) => {
  const { t } = useTranslation();
  const { 
    theme, setTheme, 
    themeColor, setThemeColor,
    radius, setRadius,
    scaling, setScaling 
  } = useTheme();

  const radiusOptions = [
    { value: 0, label: '0' },
    { value: 0.25, label: 'XS' },
    { value: 0.5, label: 'SM' },
    { value: 0.75, label: 'MD' },
    { value: 1.0, label: 'LG' },
  ];

  const scalingOptions = [
    { value: 0.95, label: '95%' },
    { value: 1.0, label: '100%' },
    { value: 1.05, label: '105%' },
    { value: 1.10, label: '110%' },
  ];

  return (
    <Drawer
      title={t('theme.title')}
      isOpen={open}
      onClose={() => onOpenChange(false)}
      width={320}
    >
      <div className="space-y-8">
        {/* Mode Section */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">{t('theme.mode.title')}</h3>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setTheme('light')}
              className={cn(
                "flex flex-col items-center justify-between rounded-lg border-2 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
                theme === 'light' ? "border-primary bg-primary/5" : "border-gray-200 dark:border-gray-700"
              )}
            >
              <Sun className={cn("mb-2 h-6 w-6", theme === 'light' ? "text-primary" : "text-gray-500")} />
              <span className={cn("text-xs", theme === 'light' ? "font-medium text-primary" : "text-gray-500")}>{t('theme.mode.light')}</span>
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={cn(
                "flex flex-col items-center justify-between rounded-lg border-2 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
                theme === 'dark' ? "border-primary bg-primary/5" : "border-gray-200 dark:border-gray-700"
              )}
            >
              <Moon className={cn("mb-2 h-6 w-6", theme === 'dark' ? "text-primary" : "text-gray-500")} />
              <span className={cn("text-xs", theme === 'dark' ? "font-medium text-primary" : "text-gray-500")}>{t('theme.mode.dark')}</span>
            </button>
            <button
              onClick={() => setTheme('system')}
              className={cn(
                "flex flex-col items-center justify-between rounded-lg border-2 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
                theme === 'system' ? "border-primary bg-primary/5" : "border-gray-200 dark:border-gray-700"
              )}
            >
              <Monitor className={cn("mb-2 h-6 w-6", theme === 'system' ? "text-primary" : "text-gray-500")} />
              <span className={cn("text-xs", theme === 'system' ? "font-medium text-primary" : "text-gray-500")}>{t('theme.mode.system')}</span>
            </button>
          </div>
        </div>

        {/* Color Section */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">{t('theme.color.title')}</h3>
          <div className="flex flex-wrap gap-3">
             {(Object.keys(themeColors) as ThemeColor[]).map((color) => (
              <button
                key={color}
                onClick={() => setThemeColor(color)}
                className={cn(
                  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-all",
                  themeColor === color ? "ring-2 ring-gray-400 ring-offset-2 dark:ring-gray-500 scale-110" : "hover:scale-110"
                )}
                style={{ backgroundColor: themeColors[color] }}
              >
                {themeColor === color && <Check className="h-4 w-4 text-white" />}
              </button>
             ))}
          </div>
        </div>

        {/* Radius Section */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">Radius</h3>
          <div className="grid grid-cols-5 gap-2">
            {radiusOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setRadius(option.value)}
                className={cn(
                  "flex h-8 items-center justify-center rounded-md border text-xs font-medium transition-colors",
                  radius === option.value 
                    ? "border-primary bg-primary text-primary-foreground" 
                    : "border-gray-200 bg-transparent hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scaling Section */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">Scaling</h3>
          <div className="grid grid-cols-4 gap-2">
            {scalingOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setScaling(option.value)}
                className={cn(
                  "flex h-8 items-center justify-center rounded-md border text-xs font-medium transition-colors",
                  scaling === option.value 
                    ? "border-primary bg-primary text-primary-foreground" 
                    : "border-gray-200 bg-transparent hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  );
};
