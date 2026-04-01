import React from 'react';
import { Link } from 'wouter';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface BreadcrumbItem {
  title: React.ReactNode;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ 
  items, 
  separator = <ChevronRight className="w-4 h-4 text-muted-foreground" />,
  className 
}) => {
  return (
    <nav className={cn("flex items-center space-x-2 text-sm", className)} aria-label="Breadcrumb">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        
        return (
          <div key={index} className="flex items-center">
            {index > 0 && (
              <span className="mx-2 text-muted-foreground" aria-hidden="true">
                {separator}
              </span>
            )}
            
            {item.href && !isLast ? (
              <Link 
                href={item.href} 
                className="text-muted-foreground hover:text-foreground transition-colors font-medium"
              >
                {item.title}
              </Link>
            ) : (
              <span className={cn(isLast ? "text-foreground font-semibold" : "text-muted-foreground")}>
                {item.title}
              </span>
            )}
          </div>
        );
      })}
    </nav>
  );
};
