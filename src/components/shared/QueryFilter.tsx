import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface QueryFilterProps {
  onSearch?: () => void;
  onReset?: () => void;
  loading?: boolean;
  defaultCollapsed?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const QueryFilter: React.FC<QueryFilterProps> = ({
  onSearch,
  onReset,
  loading = false,
  defaultCollapsed = false,
  children,
  className
}) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  return (
    <Card className={cn("p-4 mb-4", className)}>
      <div className={cn(
        "grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 transition-all duration-300 ease-in-out",
        collapsed ? "max-h-[60px] overflow-hidden" : "max-h-[1000px]"
      )}>
        {children}
        
        {/* Actions embedded in the grid flow or separate? 
            If separate, they might not align well. 
            Common pattern: Actions are separate or last item.
            For now, let's put actions in a separate footer-like area but on the right.
        */}
      </div>
      
      <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-100">
        <Button variant="outline" onClick={onReset} disabled={loading}>
          <RotateCcw className="w-4 h-4 mr-2" />
          Reset
        </Button>
        <Button onClick={onSearch} loading={loading}>
          <Search className="w-4 h-4 mr-2" />
          Search
        </Button>
        <Button 
          variant="ghost" 
          onClick={() => setCollapsed(!collapsed)}
          className="ml-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
        >
          {collapsed ? (
            <>
              Expand <ChevronDown className="w-4 h-4 ml-1" />
            </>
          ) : (
            <>
              Collapse <ChevronUp className="w-4 h-4 ml-1" />
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};
