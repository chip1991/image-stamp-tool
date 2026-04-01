import React from 'react';
import { cn } from '@/utils/cn';

interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  onSubmit?: (e: React.FormEvent) => void;
}

export const SimpleForm: React.FC<FormProps> = ({ className, children, onSubmit, ...props }) => {
  return (
    <form className={cn('space-y-6', className)} onSubmit={onSubmit} {...props}>
      {children}
    </form>
  );
};

interface FormItemProps {
  label?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const SimpleFormItem: React.FC<FormItemProps> = ({ label, error, required, children, className }) => {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-sm font-medium text-red-500">{error}</p>}
    </div>
  );
};
