import React from 'react';
import { cn } from '@/utils/cn';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from 'react-i18next';

export interface PaginationProps {
  current: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({ 
  current, 
  total, 
  pageSize, 
  onChange, 
  className 
}) => {
  const { t } = useTranslation();
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        variant="outline"
        size="sm"
        disabled={current <= 1}
        onClick={() => onChange(current - 1)}
        icon={<ChevronLeft className="w-4 h-4" />}
      >
        {t('pagination.prev')}
      </Button>
      <div className="text-sm text-muted-foreground">
        {t('pagination.total', { current, total: totalPages })}
      </div>
      <Button
        variant="outline"
        size="sm"
        disabled={current >= totalPages}
        onClick={() => onChange(current + 1)}
      >
        {t('pagination.next')} <ChevronRight className="ml-2 w-4 h-4" />
      </Button>
    </div>
  );
};
