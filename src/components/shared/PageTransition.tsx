import React from 'react';
import { cn } from '@/utils/cn';

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children, className }) => {
  return (
    <div
      className={cn("animate-in fade-in slide-in-from-bottom-4 duration-500", className)}
    >
      {children}
    </div>
  );
};
