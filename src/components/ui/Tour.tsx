import React, { useEffect, useRef } from 'react';
import { driver, DriveStep, Config } from 'driver.js';
import 'driver.js/dist/driver.css';

export interface TourStep {
  target: string | HTMLElement; // Selector or Element
  title: string;
  description: string;
  placement?: 'top' | 'bottom' | 'left' | 'right';
}

export interface TourProps {
  /** Whether the tour is open */
  open?: boolean;
  /** Callback when the tour is closed */
  onClose?: () => void;
  /** Steps of the tour */
  steps: TourStep[];
  /** Optional driver.js config */
  config?: Config;
}

export const Tour: React.FC<TourProps> = ({ open, onClose, steps, config }) => {
  const driverObj = useRef<ReturnType<typeof driver> | null>(null);

  useEffect(() => {
    if (!driverObj.current) {
      driverObj.current = driver({
        animate: true,
        showProgress: true,
        allowClose: true,
        onDestroyed: onClose, // Called when user closes via ESC or overlay click
        ...config,
        steps: steps.map((step) => ({
          element: step.target,
          popover: {
            title: step.title,
            description: step.description,
            side: step.placement || 'bottom',
            align: 'start',
          },
        }) as DriveStep),
      });
    }

    if (open) {
      driverObj.current.drive();
    } else {
        // driver.js doesn't expose a clear 'close' method in v1.x that works perfectly if already destroyed
        // But drive() usually resets. If we need to force close, we rely on state management.
    }
    
    // Cleanup not strictly necessary for driver.js singletons but good practice if component unmounts
    return () => {
        if (open) {
            driverObj.current?.destroy();
        }
    }
  }, [open, steps, config, onClose]);

  return null; // Renderless component
};
