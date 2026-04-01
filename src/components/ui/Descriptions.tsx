import React from 'react';
import { cn } from '@/utils/cn';

export interface DescriptionItem {
  label: React.ReactNode;
  children: React.ReactNode;
  span?: number;
}

export interface DescriptionsProps {
  title?: React.ReactNode;
  items: DescriptionItem[];
  column?: 1 | 2 | 3 | 4;
  className?: string;
  bordered?: boolean;
}

export const Descriptions: React.FC<DescriptionsProps> = ({ 
  title, 
  items, 
  column = 3, 
  className,
  bordered = false
}) => {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div className={cn("w-full", className)}>
      {title && (
        <h3 className="text-lg font-semibold leading-none tracking-tight mb-4 text-gray-900">
          {title}
        </h3>
      )}
      <div className={cn(
        "grid gap-6", 
        gridCols[column],
        bordered && "border rounded-lg p-6 bg-white shadow-sm"
      )}>
        {items?.map((item, i) => (
          <div 
            key={i} 
            className="flex flex-col space-y-1.5"
            style={item.span ? { gridColumn: `span ${item.span}` } : undefined}
          >
            <dt className="text-sm font-normal text-muted-foreground text-gray-500">
              {item.label}
            </dt>
            <dd className="text-sm font-medium text-gray-900 leading-none">
              {item.children || '-'}
            </dd>
          </div>
        ))}
      </div>
    </div>
  );
};
