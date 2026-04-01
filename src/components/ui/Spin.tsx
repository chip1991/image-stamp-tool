import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SpinProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  spinning?: boolean;
  children?: React.ReactNode;
}

export const Spin: React.FC<SpinProps> = ({ size = 'md', className, spinning = true, children }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  const spinner = (
    <Loader2 
      className={cn(
        'animate-spin text-primary', 
        sizeClasses[size], 
        className
      )} 
    />
  );

  if (!children) {
    return spinning ? spinner : null;
  }

  return (
    <div className={cn("relative", className)}>
      <div className={cn("transition-opacity duration-200", spinning ? "opacity-50 pointer-events-none select-none" : "opacity-100")}>
        {children}
      </div>
      {spinning && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          {spinner}
        </div>
      )}
    </div>
  );
};
