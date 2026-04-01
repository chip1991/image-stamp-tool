import React from 'react';
import { cn } from '@/utils/cn';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  Lock, 
  FileQuestion, 
  ServerCrash 
} from 'lucide-react';

export type ResultStatus = 'success' | 'error' | 'warning' | 'info' | '403' | '404' | '500';

export interface ResultProps {
  status: ResultStatus;
  title: React.ReactNode;
  subTitle?: React.ReactNode;
  extra?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

const statusIconMap: Record<ResultStatus, React.ReactNode> = {
  success: <CheckCircle className="w-16 h-16 text-green-500" />,
  error: <XCircle className="w-16 h-16 text-red-500" />,
  warning: <AlertTriangle className="w-16 h-16 text-orange-500" />,
  info: <Info className="w-16 h-16 text-blue-500" />,
  '403': <Lock className="w-20 h-20 text-gray-400" />,
  '404': <FileQuestion className="w-20 h-20 text-gray-400" />,
  '500': <ServerCrash className="w-20 h-20 text-red-500" />,
};

export const Result: React.FC<ResultProps> = ({
  status,
  title,
  subTitle,
  extra,
  icon,
  className,
}) => {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8 text-center animate-in fade-in-50", className)}>
      <div className="mb-6">
        {icon || statusIconMap[status]}
      </div>
      <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-2">
        {title}
      </h2>
      {subTitle && (
        <div className="text-muted-foreground text-gray-500 mb-6 max-w-md">
          {subTitle}
        </div>
      )}
      {extra && (
        <div className="flex items-center gap-4">
          {extra}
        </div>
      )}
    </div>
  );
};
