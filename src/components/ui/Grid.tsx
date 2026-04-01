import React from 'react';
import { cn } from '@/utils/cn';

interface GridRowProps {
  children: React.ReactNode;
  gutter?: number | [number, number];
  justify?: 'start' | 'end' | 'center' | 'space-around' | 'space-between';
  align?: 'top' | 'middle' | 'bottom';
  className?: string;
}

const Row: React.FC<GridRowProps> = ({ children, gutter = 0, justify = 'start', align = 'top', className }) => {
  const justifyMap = {
    start: 'justify-start',
    end: 'justify-end',
    center: 'justify-center',
    'space-around': 'justify-around',
    'space-between': 'justify-between',
  };
  const alignMap = {
    top: 'items-start',
    middle: 'items-center',
    bottom: 'items-end',
  };
  
  const gutterStyle = Array.isArray(gutter) 
    ? { marginLeft: -gutter[0]/2, marginRight: -gutter[0]/2, marginTop: -gutter[1]/2, marginBottom: -gutter[1]/2 }
    : { marginLeft: -gutter/2, marginRight: -gutter/2 };

  return (
    <div 
      className={cn('flex flex-wrap', justifyMap[justify], alignMap[align], className)}
      style={gutterStyle}
    >
      {React.Children.map(children, child => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, { gutter } as any);
        }
        return child;
      })}
    </div>
  );
};

interface GridColProps {
  children: React.ReactNode;
  span?: number;
  offset?: number;
  gutter?: number | [number, number];
  className?: string;
}

const Col: React.FC<GridColProps> = ({ children, span = 24, offset = 0, gutter = 0, className }) => {
  const paddingStyle = Array.isArray(gutter)
    ? { paddingLeft: gutter[0]/2, paddingRight: gutter[0]/2, paddingTop: gutter[1]/2, paddingBottom: gutter[1]/2 }
    : { paddingLeft: gutter/2, paddingRight: gutter/2 };

  return (
    <div 
      className={cn(className)}
      style={{ 
        flex: `0 0 ${(span / 24) * 100}%`,
        maxWidth: `${(span / 24) * 100}%`,
        marginLeft: offset ? `${(offset / 24) * 100}%` : undefined,
        ...paddingStyle
      }}
    >
      {children}
    </div>
  );
};

export const Grid = { Row, Col };
export { Row, Col };
