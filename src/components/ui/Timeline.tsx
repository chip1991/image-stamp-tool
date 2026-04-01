import React from 'react';
import { cn } from '@/utils/cn';

export const Timeline: React.FC<any> = ({ children }) => (
  <ul className="space-y-4 border-l border-border ml-2 pl-4">{children}</ul>
);

export const TimelineItem: React.FC<any> = ({ children, color = 'primary' }) => {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    gray: 'bg-gray-500',
    primary: 'bg-primary'
  };

  return (
    <li className="relative">
      <div className={cn(
        "absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-background",
        colorMap[color] || colorMap.primary
      )} />
      <div className="text-foreground">{children}</div>
    </li>
  );
};
