import React from 'react';
import { Breadcrumb, BreadcrumbItem } from '@/components/ui/Breadcrumb';
import { Spin } from '@/components/ui/Spin';
import { cn } from '@/utils/cn';
import { PageTransition } from '@/components/shared/PageTransition';

interface PageContainerProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  breadcrumb?: BreadcrumbItem[];
  extra?: React.ReactNode;
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const PageContainer: React.FC<PageContainerProps> = ({
  title,
  description,
  breadcrumb,
  extra,
  loading = false,
  className,
  children
}) => {
  return (
    <PageTransition className={cn("space-y-6", className)}>
      {(title || breadcrumb || extra || description) && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-1.5">
              {breadcrumb && breadcrumb.length > 0 && (
                <Breadcrumb items={breadcrumb} className="mb-2" />
              )}
              {title && (
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            {extra && (
              <div className="flex items-center gap-2">
                {extra}
              </div>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Spin size="lg" />
        </div>
      ) : (
        <div>
          {children}
        </div>
      )}
    </PageTransition>
  );
};
