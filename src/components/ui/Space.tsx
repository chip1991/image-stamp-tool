import React from 'react';
import { cn } from '@/utils/cn';

interface SpaceProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'small' | 'middle' | 'large' | 'lg' | number;
  direction?: 'horizontal' | 'vertical';
  wrap?: boolean;
}

export const Space: React.FC<SpaceProps> = ({ 
  size = 'small', 
  direction = 'horizontal', 
  wrap = false,
  className,
  children,
  ...props 
}) => {
  const gapMap: Record<string, string> = {
    small: 'gap-2',
    middle: 'gap-4',
    large: 'gap-6',
    lg: 'gap-6',
  };

  const gapClass = typeof size === 'number' ? `gap-[${size}px]` : gapMap[size as string] || 'gap-2';

  return (
    <div 
      className={cn(
        'flex',
        direction === 'vertical' ? 'flex-col' : 'flex-row',
        wrap ? 'flex-wrap' : '',
        gapClass,
        className
      )} 
      {...props}
    >
      {children}
    </div>
  );
};
