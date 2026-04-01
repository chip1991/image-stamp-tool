import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface DrawerProps {
  title?: React.ReactNode;
  placement?: 'left' | 'right' | 'top' | 'bottom';
  width?: number | string;
  height?: number | string;
  isOpen?: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  title,
  placement = 'right',
  width = 378,
  height,
  isOpen = false,
  onClose,
  children,
  footer,
  className,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const placementClasses = {
    right: 'top-0 right-0 h-full',
    left: 'top-0 left-0 h-full',
    top: 'top-0 left-0 w-full',
    bottom: 'bottom-0 left-0 w-full',
  };

  const transformClasses = {
    right: 'translate-x-0',
    left: 'translate-x-0',
    top: 'translate-y-0',
    bottom: 'translate-y-0',
  };

  return createPortal(
    <>
      <div 
        className="fixed inset-0 bg-black/50 z-40 transition-opacity" 
        onClick={onClose}
      />
      <div 
        className={cn(
          "fixed bg-background z-50 shadow-xl flex flex-col transition-transform duration-300",
          placementClasses[placement],
          transformClasses[placement],
          className
        )}
        style={{ width: placement === 'left' || placement === 'right' ? width : undefined, height: placement === 'top' || placement === 'bottom' ? height : undefined }}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="text-lg font-semibold text-foreground">{title}</div>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-auto p-4 text-foreground">
          {children}
        </div>
        {footer && (
          <div className="border-t border-border p-4">
            {footer}
          </div>
        )}
      </div>
    </>,
    document.body
  );
};
