import React from 'react';
import { cn } from '@/utils/cn';
import { Check } from 'lucide-react';

interface Step {
  title: string;
  description?: string;
}

interface StepsProps {
  current: number;
  items: Step[];
  className?: string;
}

export const Steps: React.FC<StepsProps> = ({ current, items, className }) => {
  return (
    <div className={cn('w-full', className)}>
      <ol className="flex items-center w-full">
        {items.map((step, index) => {
          const isCompleted = index < current;
          const isCurrent = index === current;
          const isLast = index === items.length - 1;

          return (
            <li key={index} className={cn("flex items-center", isLast ? "w-auto" : "w-full")}>
              <div className="flex items-center">
                <div className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full ring-1 ring-offset-2 ring-offset-background",
                  isCompleted ? "bg-primary ring-primary text-primary-foreground" : 
                  isCurrent ? "bg-background ring-primary text-primary" : "bg-background ring-muted text-muted-foreground"
                )}>
                  {isCompleted ? <Check className="w-5 h-5" /> : <span>{index + 1}</span>}
                </div>
                <div className="ml-3 mr-4 hidden sm:block">
                  <p className={cn("text-sm font-medium", isCurrent || isCompleted ? "text-foreground" : "text-muted-foreground")}>
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="text-xs text-muted-foreground">{step.description}</p>
                  )}
                </div>
              </div>
              {!isLast && (
                <div className="flex-1 hidden sm:block w-full h-0.5 bg-muted mx-4">
                  <div className={cn("h-full bg-primary transition-all duration-500", isCompleted ? "w-full" : "w-0")} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};
