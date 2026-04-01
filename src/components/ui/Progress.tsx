import React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cn } from '@/utils/cn';

interface ProgressProps {
  percent?: number;
  status?: 'active' | 'exception' | 'success' | 'normal';
  type?: 'line' | 'circle';
  showInfo?: boolean;
  strokeColor?: string;
  className?: string;
  // Radix specific
  value?: number;
}

export const Progress: React.FC<ProgressProps> = ({ 
  percent = 0, 
  value,
  status = 'normal', 
  type = 'line', 
  showInfo = true,
  className 
}) => {
  // Compatible with both percent and value
  const progressValue = value !== undefined ? value : percent;

  const getColor = () => {
    if (status === 'exception') return 'bg-red-500';
    if (status === 'success') return 'bg-green-500';
    return 'bg-primary';
  };

  const colorClass = getColor();

  // Keep custom implementation for circle as Radix doesn't support it
  if (type === 'circle') {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progressValue / 100) * circumference;
    
    return (
      <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: 100, height: 100 }}>
         <svg className="w-full h-full transform -rotate-90">
          <circle
            className="text-secondary"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
          />
          <circle
            className={status === 'exception' ? 'text-red-500' : status === 'success' ? 'text-green-500' : 'text-primary'}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
          />
        </svg>
        {showInfo && <span className="absolute text-sm font-medium">{progressValue}%</span>}
      </div>
    );
  }

  // Use Radix UI for line progress
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <ProgressPrimitive.Root
        className="relative h-2 w-full overflow-hidden rounded-full bg-secondary"
        value={progressValue}
      >
        <ProgressPrimitive.Indicator
          className={cn("h-full w-full flex-1 bg-primary transition-all", colorClass)}
          style={{ transform: `translateX(-${100 - (progressValue || 0)}%)` }}
        />
      </ProgressPrimitive.Root>
      {showInfo && <div className="text-sm w-8">{progressValue}%</div>}
    </div>
  );
};
