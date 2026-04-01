import React from 'react';
import { cn } from '@/utils/cn';
import { X } from 'lucide-react';

interface TagProps {
  label: string;
  icon?: React.ReactNode;
  onClose?: () => void;
  className?: string;
}

export const Tag: React.FC<TagProps> = ({ label, icon, onClose, className }) => {
  return (
    <span className={cn('inline-flex items-center gap-1 px-3 py-1 rounded-md text-sm font-medium bg-muted text-muted-foreground', className)}>
      {icon}
      {label}
      {onClose && (
        <button onClick={onClose} className="hover:text-foreground ml-1 transition-colors">
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};
