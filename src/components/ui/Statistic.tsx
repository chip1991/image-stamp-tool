import React from 'react';
import { cn } from '@/utils/cn';

interface StatisticProps {
  title: string;
  value: string | number;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  valueStyle?: React.CSSProperties;
  className?: string;
  precision?: number;
}

export const Statistic: React.FC<StatisticProps> = ({ 
  title, 
  value, 
  prefix, 
  suffix, 
  valueStyle,
  className,
  precision
}) => {
  const formattedValue = typeof value === 'number' && typeof precision === 'number' 
    ? value.toFixed(precision) 
    : value;

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="text-sm text-muted-foreground mb-1">{title}</div>
      <div className="text-2xl font-bold flex items-center gap-1 text-foreground" style={valueStyle}>
        {prefix}
        <span>{formattedValue}</span>
        {suffix}
      </div>
    </div>
  );
};
