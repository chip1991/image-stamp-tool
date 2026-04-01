import React from 'react';
import { cn } from '@/utils/cn';
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react';

interface AlertProps {
  type?: 'success' | 'info' | 'warning' | 'error';
  message: string;
  description?: string;
  showIcon?: boolean;
  closable?: boolean;
  onClose?: () => void;
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({ 
  type = 'info', 
  message, 
  description, 
  showIcon, 
  closable, 
  onClose,
  className 
}) => {
  const styles = {
    success: 'bg-green-50 text-green-600 border-green-200',
    info: 'bg-blue-50 text-blue-600 border-blue-200',
    warning: 'bg-orange-50 text-orange-500 border-orange-200',
    error: 'bg-red-50 text-red-600 border-red-200',
  };

  const icons = {
    success: CheckCircle,
    info: Info,
    warning: AlertCircle,
    error: XCircle,
  };

  const Icon = icons[type];

  return (
    <div className={cn('relative w-full rounded-lg border p-4', styles[type], className)}>
      <div className="flex items-start gap-3">
        {showIcon && <Icon className="h-5 w-5 mt-0.5" />}
        <div className="flex-1">
          <h5 className="font-medium leading-none tracking-tight">{message}</h5>
          {description && <div className="mt-2 text-sm opacity-90">{description}</div>}
        </div>
        {closable && (
          <button onClick={onClose} className="absolute top-4 right-4 hover:opacity-70">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
