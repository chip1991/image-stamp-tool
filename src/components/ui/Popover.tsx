import React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '@/utils/cn';

interface PopoverProps {
  content: React.ReactNode;
  title?: React.ReactNode;
  trigger?: React.ReactNode;
  children?: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  className?: string;
}

export const Popover: React.FC<PopoverProps> = ({ 
  content, 
  title, 
  trigger, 
  children,
  side = 'bottom',
  align = 'center',
  className 
}) => {
  const triggerNode = trigger || children;

  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger asChild>
        {React.isValidElement(triggerNode) ? triggerNode : <span>{triggerNode}</span>}
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side={side}
          align={align}
          sideOffset={4}
          className={cn(
            "z-50 w-72 rounded-md border border-border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
            className
          )}
        >
          {title && (
            <div className="space-y-2 border-b border-border pb-2 mb-2">
              <h4 className="font-medium leading-none">{title}</h4>
            </div>
          )}
          {content}
          <PopoverPrimitive.Arrow className="fill-popover" />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};
