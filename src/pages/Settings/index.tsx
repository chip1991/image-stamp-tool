import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { 
  Bell, Shield, Monitor, Moon, Smartphone, Check, 
  Languages, Stamp, Lock, Key, Phone, Laptop, Sun, Palette
} from 'lucide-react';
import { toast } from 'sonner';

import { useTheme, themeColors, ThemeColor } from '@/contexts/ThemeContext';
import { cn } from '@/utils/cn';

interface NotificationState {
  email: boolean;
  system: boolean;
  marketing: boolean;
}

interface DeviceSession {
  id: string;
  device: string;
  location: string;
  time: string;
  isCurrent: boolean;
  type: 'desktop' | 'mobile';
}

export const Settings: React.FC = () => {
  const { 
    theme, setTheme, 
    themeColor, setThemeColor, 
    watermarkEnabled, setWatermarkEnabled,
    radius, setRadius,
    scaling, setScaling
  } = useTheme();
  const { t, i18n } = useTranslation();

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

  // Notification Settings State
  const [notifications, setNotifications] = useState<NotificationState>({
    email: true,
    system: true,
    marketing: false
  });

  // Device Sessions State
  const [devices, setDevices] = useState<DeviceSession[]>([]);

  // Load notifications from local storage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('settings-notifications');
      if (saved) {
        setNotifications(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to parse notification settings', e);
    }
  }, []);

  // Detect current device info
  useEffect(() => {
    const getDeviceInfo = () => {
      const ua = navigator.userAgent;
      let browser = 'Unknown Browser';
      if (ua.includes('Firefox')) browser = 'Firefox';
      else if (ua.includes('SamsungBrowser')) browser = 'Samsung Internet';
      else if (ua.includes('Opera') || ua.includes('OPR')) browser = 'Opera';
      else if (ua.includes('Edge')) browser = 'Edge';
      else if (ua.includes('Chrome')) browser = 'Chrome';
      else if (ua.includes('Safari')) browser = 'Safari';

      let os = 'Unknown OS';
      if (ua.includes('Win')) os = 'Windows';
      else if (ua.includes('Mac')) os = 'macOS';
      else if (ua.includes('Linux')) os = 'Linux';
      else if (ua.includes('Android')) os = 'Android';
      else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);

      return {
        id: 'current-session',
        device: `${browser} on ${os}`,
        location: t('settings.security.device.current'),
        time: t('settings.security.device.online'),
        isCurrent: true,
        type: (isMobile ? 'mobile' : 'desktop') as 'desktop' | 'mobile'
      };
    };

    const current = getDeviceInfo();
    const other: DeviceSession = {
      id: 'other-session',
      device: 'iPhone 14 Pro',
      location: 'Hangzhou',
      time: '2h ago',
      isCurrent: false,
      type: 'mobile'
    };

    setDevices([current, other]);
  }, [t]);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    toast.success(t('common.action.update'), {
      description: t('settings.language.title') + ' - ' + lng
    });
  };

  const handleNotificationChange = (key: keyof NotificationState, value: boolean) => {
    const newSettings = { ...notifications, [key]: value };
    setNotifications(newSettings);
    localStorage.setItem('settings-notifications', JSON.stringify(newSettings));
    toast.success(t('common.action.save'), {
      description: t('settings.notification.title')
    });
  };

  const currentLanguage = i18n.language;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('settings.title')}</h1>
        <p className="text-muted-foreground mt-1">{t('settings.subtitle')}</p>
      </div>

      {/* Language Settings */}
      <Card>
        <CardHeader>
          <CardTitle>
            <div className="flex items-center gap-2">
              <Languages className="w-5 h-5 text-primary" />
              <span>{t('settings.language.title')}</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { code: 'zh-CN', label: t('settings.language.zh'), sub: '简体中文', flag: '🇨🇳' },
              { code: 'zh-TW', label: t('settings.language.zh-TW'), sub: '繁體中文', flag: '🇭🇰' },
              { code: 'en-US', label: t('settings.language.en'), sub: 'English', flag: '🇺🇸' },
            ].map((lang) => (
              <button 
                key={lang.code}
                onClick={() => changeLanguage(lang.code)}
                className={cn(
                  "p-4 border-2 rounded-xl text-left transition-all",
                  currentLanguage === lang.code || (currentLanguage === 'zh' && lang.code === 'zh-CN') || (currentLanguage === 'en' && lang.code === 'en-US') || (currentLanguage === 'ja' && lang.code === 'ja-JP')
                    ? "border-primary bg-primary/10" 
                    : "border-border hover:border-primary/50 hover:bg-primary/5"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center text-xl">
                    {lang.flag}
                  </div>
                  {(currentLanguage === lang.code || (currentLanguage === 'zh' && lang.code === 'zh-CN') || (currentLanguage === 'en' && lang.code === 'en-US') || (currentLanguage === 'ja' && lang.code === 'ja-JP')) && <Check className="w-5 h-5 text-primary" />}
                </div>
                <div className="font-medium text-foreground">{lang.label}</div>
                <div className="text-xs text-muted-foreground mt-1">{lang.sub}</div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <CardTitle>
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary" />
              <span>Appearance</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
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
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              <span>{t('settings.notification.title')}</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-foreground">{t('settings.notification.email.title')}</div>
              <div className="text-xs text-muted-foreground">{t('settings.notification.email.desc')}</div>
            </div>
            <Switch 
              checked={notifications.email}
              onChange={(v) => handleNotificationChange('email', v)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-foreground">{t('settings.notification.system.title')}</div>
              <div className="text-xs text-muted-foreground">{t('settings.notification.system.desc')}</div>
            </div>
            <Switch 
              checked={notifications.system}
              onChange={(v) => handleNotificationChange('system', v)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-foreground">{t('settings.notification.marketing.title')}</div>
              <div className="text-xs text-muted-foreground">{t('settings.notification.marketing.desc')}</div>
            </div>
            <Switch 
              checked={notifications.marketing}
              onChange={(v) => handleNotificationChange('marketing', v)}
            />
          </div>
        </div>
        </CardContent>
      </Card>

      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <CardTitle>
            <div className="flex items-center gap-2">
              <Monitor className="w-5 h-5 text-primary" />
              <span>{t('settings.appearance.title')}</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button 
            onClick={() => setTheme('system')}
            className={cn(
              "p-4 border-2 rounded-xl text-left transition-all",
              theme === 'system' 
                ? "border-primary bg-primary/10" 
                : "border-border hover:border-primary/50 hover:bg-primary/5"
            )}
          >
            <div className="mb-3 w-8 h-8 bg-background rounded-lg shadow-sm flex items-center justify-center border border-border">
              <Monitor className="w-5 h-5 text-primary" />
            </div>
            <div className="font-medium text-foreground">{t('settings.appearance.theme.system.title')}</div>
            <div className="text-xs text-muted-foreground mt-1">{t('settings.appearance.theme.system.desc')}</div>
          </button>
          <button 
            onClick={() => setTheme('light')}
            className={cn(
              "p-4 border-2 rounded-xl text-left transition-all",
              theme === 'light' 
                ? "border-primary bg-primary/10" 
                : "border-border hover:border-primary/50 hover:bg-primary/5"
            )}
          >
            <div className="mb-3 w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-border shadow-sm">
              <Sun className="w-5 h-5 text-orange-500" />
            </div>
            <div className="font-medium text-foreground">{t('settings.appearance.theme.light.title')}</div>
            <div className="text-xs text-muted-foreground mt-1">{t('settings.appearance.theme.light.desc')}</div>
          </button>
          <button 
            onClick={() => setTheme('dark')}
            className={cn(
              "p-4 border-2 rounded-xl text-left transition-all",
              theme === 'dark' 
                ? "border-primary bg-primary/10" 
                : "border-border hover:border-primary/50 hover:bg-primary/5"
            )}
          >
            <div className="mb-3 w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center border border-border">
              <Moon className="w-5 h-5 text-blue-400" />
            </div>
            <div className="font-medium text-foreground">{t('settings.appearance.theme.dark.title')}</div>
            <div className="text-xs text-muted-foreground mt-1">{t('settings.appearance.theme.dark.desc')}</div>
          </button>
        </div>

        <div>
          <div className="text-sm font-medium text-foreground mb-3">{t('settings.appearance.color.title')}</div>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(themeColors) as ThemeColor[]).map((color) => (
              <button
                key={color}
                onClick={() => setThemeColor(color)}
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center transition-all",
                  themeColor === color 
                    ? "ring-2 ring-offset-2 ring-primary scale-110" 
                    : "hover:scale-110"
                )}
                style={{ backgroundColor: themeColors[color] }}
                aria-label={`Select ${color} theme`}
              >
                {themeColor === color && <Check className="w-4 h-4 text-white" />}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                <Stamp className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">{t('settings.appearance.watermark.title')}</div>
                <div className="text-xs text-muted-foreground">{t('settings.appearance.watermark.desc')}</div>
              </div>
            </div>
            <Switch 
              checked={watermarkEnabled} 
              onChange={setWatermarkEnabled} 
            />
          </div>
        </div>
        </CardContent>
      </Card>

      {/* Security Settings (Merged with Profile Security) */}
      <Card>
        <CardHeader>
          <CardTitle>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span>{t('settings.security.title')}</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
          {/* Account Security (Password/Phone/MFA) */}
          <div className="flex items-center justify-between py-3 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                <Lock className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">{t('settings.security.password')}</div>
                <div className="text-xs text-muted-foreground">{t('settings.security.passwordSet')}</div>
              </div>
            </div>
            <Button variant="link" size="sm">{t('settings.security.change')}</Button>
          </div>
          
          <div className="flex items-center justify-between py-3 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                <Phone className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">{t('settings.security.phone')}</div>
                <div className="text-xs text-muted-foreground">138****0000</div>
              </div>
            </div>
            <Button variant="link" size="sm">{t('settings.security.changePhone')}</Button>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                <Key className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">{t('settings.security.mfa')}</div>
                <div className="text-xs text-muted-foreground">{t('settings.security.disabled')}</div>
              </div>
            </div>
            <Button variant="link" size="sm">{t('settings.security.enable')}</Button>
          </div>

          {/* Device Sessions */}
          {devices.map((session) => (
            <div key={session.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                  {session.type === 'mobile' ? (
                    <Smartphone className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <Laptop className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">{session.device}</div>
                  <div className="text-xs text-muted-foreground">{session.location} · {session.time}</div>
                </div>
              </div>
              {session.isCurrent ? (
                <div className="text-xs text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400 px-2 py-1 rounded-full font-medium">
                  {t('settings.security.device.online')}
                </div>
              ) : (
                <Button variant="outline" size="sm">{t('settings.security.device.logout')}</Button>
              )}
            </div>
          ))}
        </div>
        </CardContent>
        
        <CardFooter className="justify-end border-t pt-6">
          <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 dark:bg-red-900/10 dark:border-red-900/30 dark:hover:bg-red-900/20">
            {t('settings.security.device.logoutAll')}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};
