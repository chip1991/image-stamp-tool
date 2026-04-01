import React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface CollapseItemProps {
  key: string | number;
  label?: React.ReactNode;
  title?: React.ReactNode; // alias
  children: React.ReactNode;
}

interface CollapseProps {
  items: CollapseItemProps[];
  defaultActiveKey?: string | string[];
  accordion?: boolean;
  className?: string;
}

export const Collapse: React.FC<CollapseProps> = ({ 
  items, 
  defaultActiveKey, 
  accordion = false, 
  className 
}) => {
  // Determine if we are in single or multiple mode
  const type = accordion ? 'single' : 'multiple';
  
  // Normalize default value
  const defaultValue = defaultActiveKey 
    ? (Array.isArray(defaultActiveKey) ? (accordion ? defaultActiveKey[0] : defaultActiveKey) : defaultActiveKey)
    : undefined;

  return (
    <AccordionPrimitive.Root
      type={type as any}
      defaultValue={defaultValue as any}
      collapsible={accordion}
      className={cn("w-full border rounded-md border-border", className)}
    >
      {items.map((item, index) => {
        const key = String(item.key);
        const header = item.label || item.title;
        const isLast = index === items.length - 1;

        return (
          <AccordionPrimitive.Item 
            key={key} 
            value={key}
            className={cn("border-b border-border", isLast && "border-b-0")}
          >
            <AccordionPrimitive.Header className="flex">
              <AccordionPrimitive.Trigger
                className={cn(
                  "flex flex-1 items-center justify-between py-4 px-4 font-medium transition-all hover:bg-muted/50 [&[data-state=open]>svg]:rotate-180"
                )}
              >
                {header}
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
              </AccordionPrimitive.Trigger>
            </AccordionPrimitive.Header>
            <AccordionPrimitive.Content className="overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
              <div className="pb-4 pt-0 px-4">
                {item.children}
              </div>
            </AccordionPrimitive.Content>
          </AccordionPrimitive.Item>
        );
      })}
    </AccordionPrimitive.Root>
  );
};
