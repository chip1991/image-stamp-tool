import React from 'react';
import { cn } from '@/utils/cn';
import { Pagination, PaginationProps } from '@/components/ui/Pagination';
import { Spin } from '@/components/ui/Spin';

export interface ProListGrid {
  gutter?: number;
  xs?: number; // < 640px
  sm?: number; // >= 640px
  md?: number; // >= 768px
  lg?: number; // >= 1024px
  xl?: number; // >= 1280px
  xxl?: number; // >= 1536px
}

export interface ProListProps<T> {
  dataSource?: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  grid?: ProListGrid;
  pagination?: PaginationProps;
  headerTitle?: React.ReactNode;
  toolBarRender?: () => React.ReactNode[];
  loading?: boolean;
  className?: string;
  rowKey?: string | ((item: T) => string);
}

export function ProList<T = any>({
  dataSource = [],
  renderItem,
  grid,
  pagination,
  headerTitle,
  toolBarRender,
  loading = false,
  className,
  rowKey,
}: ProListProps<T>) {

  // Re-implementing grid logic to be safer with Tailwind v4
  const gridStyle = grid ? {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fill, minmax(280px, 1fr))`,
    gap: grid.gutter || 16,
  } : undefined;

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* Header */}
      {(headerTitle || toolBarRender) && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          {headerTitle && <div className="text-lg font-semibold text-gray-900">{headerTitle}</div>}
          {toolBarRender && (
            <div className="flex items-center gap-2">
              {toolBarRender().map((node, index) => (
                <React.Fragment key={index}>{node}</React.Fragment>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <Spin spinning={loading}>
        <div style={grid ? gridStyle : undefined} className={!grid ? "space-y-4" : ""}>
             {dataSource.map((item, index) => {
                const key = rowKey ? (typeof rowKey === 'function' ? rowKey(item) : (item as any)[rowKey]) : index;
                return <React.Fragment key={key}>{renderItem(item, index)}</React.Fragment>;
             })}
        </div>
      </Spin>

      {/* Pagination */}
      {pagination && (
        <div className="flex justify-end pt-4">
          <Pagination {...pagination} />
        </div>
      )}
    </div>
  );
}
