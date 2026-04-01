import React from 'react';
import { cn } from '@/utils/cn';

interface SkeletonProps {
  className?: string;
  active?: boolean;
  variant?: 'circular' | 'rectangular' | 'text';
  width?: string | number;
  height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({ 
  className, 
  active, 
  variant = 'text', 
  width, 
  height 
}) => {
  return (
    <div 
      className={cn(
        "bg-muted",
        active && "animate-pulse",
        variant === 'circular' && "rounded-full",
        variant === 'rectangular' && "rounded-md",
        variant === 'text' && "rounded h-4 w-full",
        className
      )}
      style={{
        width,
        height,
      }}
    />
  );
};
