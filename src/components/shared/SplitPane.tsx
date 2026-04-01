"use client";

import React from 'react';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import { cn } from '@/utils/cn';
import { GripVertical, GripHorizontal } from 'lucide-react';

export interface SplitPaneProps {
  direction?: 'horizontal' | 'vertical';
  defaultSize?: number; // Percentage
  minSize?: number;
  maxSize?: number;
  left: React.ReactNode;
  right: React.ReactNode;
  className?: string;
}

export const SplitPane: React.FC<SplitPaneProps> = ({
  direction = 'horizontal',
  defaultSize = 50,
  minSize = 0,
  maxSize = 100,
  left,
  right,
  className
}) => {
  return (
    <PanelGroup
      orientation={direction}
      className={cn("w-full h-full border rounded-lg overflow-hidden", className)}
    >
      <Panel defaultSize={defaultSize} minSize={minSize} maxSize={maxSize}>
        <div className="h-full w-full overflow-auto">
          {left}
        </div>
      </Panel>
      <PanelResizeHandle className={cn(
        "flex items-center justify-center bg-gray-100 hover:bg-blue-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
        direction === 'horizontal' ? "w-2 cursor-col-resize" : "h-2 cursor-row-resize"
      )}>
        {direction === 'horizontal' ? (
          <GripVertical className="h-4 w-4 text-gray-400" />
        ) : (
          <GripHorizontal className="h-4 w-4 text-gray-400" />
        )}
      </PanelResizeHandle>
      <Panel minSize={minSize}>
        <div className="h-full w-full overflow-auto">
          {right}
        </div>
      </Panel>
    </PanelGroup>
  );
};
