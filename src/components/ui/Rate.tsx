import React from 'react';
import { cn } from '@/utils/cn';
import { Star } from 'lucide-react';

interface RateProps {
  value?: number;
  onChange?: (value: number) => void;
  count?: number;
  allowHalf?: boolean;
  disabled?: boolean;
  className?: string;
}

export const Rate: React.FC<RateProps> = ({ 
  value = 0, 
  onChange, 
  count = 5, 
  disabled, 
  className 
}) => {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          type="button"
          disabled={disabled}
          onClick={() => onChange?.(i + 1)}
          className={cn(
            "focus:outline-none transition-colors",
            disabled ? "cursor-default" : "cursor-pointer hover:scale-110"
          )}
        >
          <Star 
            className={cn(
              "w-5 h-5", 
              i < value ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
            )} 
          />
        </button>
      ))}
    </div>
  );
};
