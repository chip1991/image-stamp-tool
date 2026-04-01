import React from 'react';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { cn } from '@/utils/cn';

interface DividerProps {
  className?: string;
  type?: 'horizontal' | 'vertical';
  orientation?: 'horizontal' | 'vertical';
}

export const Divider: React.FC<DividerProps> = ({ className, type = 'horizontal', orientation }) => {
  const finalOrientation = orientation || type;
  
  return (
    <SeparatorPrimitive.Root
      orientation={finalOrientation}
      className={cn(
        "shrink-0 bg-border",
        finalOrientation === 'horizontal' ? 'h-[1px] w-full my-4' : 'h-full w-[1px] mx-2 inline-block',
        className
      )}
    />
  );
};
