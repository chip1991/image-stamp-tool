import React from 'react';
import { cn } from '@/utils/cn';

interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | null) => void;
  placeholder?: string;
  className?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({ 
  value, 
  onChange, 
  placeholder,
  className 
}) => {
  const dateStr = value ? value.toISOString().split('T')[0] : '';

  return (
    <input 
      type="date" 
      className={cn(
        "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      value={dateStr}
      onChange={(e) => onChange?.(e.target.valueAsDate)}
      placeholder={placeholder}
    />
  );
};
