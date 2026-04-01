import React, { useEffect, useRef } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import { useTranslation } from 'react-i18next';

export const OnboardingTour: React.FC = () => {
  const { t } = useTranslation();
  const driverObj = useRef<ReturnType<typeof driver>>(null);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('trae_admin_tour_seen');
    
    if (!hasSeenTour) {
      driverObj.current = driver({
        showProgress: true,
        animate: true,
        steps: [
          {
            element: '[data-tour="sidebar"]',
            popover: {
              title: t('tour.sidebar.title') || 'Navigation',
              description: t('tour.sidebar.description') || 'Navigate through different modules of the application here.',
              side: 'right',
              align: 'start',
            }
          },
          {
            element: '[data-tour="command-menu"]',
            popover: {
              title: t('tour.command.title') || 'Command Menu',
              description: t('tour.command.description') || 'Press Cmd+K or click here to access global commands and navigation.',
              side: 'bottom',
              align: 'start',
            }
          },
          {
            element: '[data-tour="theme-settings"]',
            popover: {
              title: t('tour.theme.title') || 'Theme Settings',
              description: t('tour.theme.description') || 'Customize the look and feel, including colors, radius, and scaling.',
              side: 'left',
              align: 'center',
            }
          },
          {
            element: '[data-tour="user-profile"]',
            popover: {
              title: t('tour.profile.title') || 'User Profile',
              description: t('tour.profile.description') || 'Manage your account settings and preferences.',
              side: 'right',
              align: 'center',
            }
          }
        ],
        onDestroyStarted: () => {
          localStorage.setItem('trae_admin_tour_seen', 'true');
          driverObj.current?.destroy();
        },
      });

      // Small delay to ensure elements are rendered
      setTimeout(() => {
        driverObj.current?.drive();
      }, 1000);
    }
  }, [t]);

  return null;
};
