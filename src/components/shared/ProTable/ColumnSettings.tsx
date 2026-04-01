import { useTranslation } from 'react-i18next';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Table } from '@tanstack/react-table';
import { Checkbox } from '@/components/ui/Checkbox';
import { GripVertical } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SortableColumnItemProps {
  id: string;
  column: any;
}

const SortableColumnItem = ({ id, column }: SortableColumnItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 'auto',
    position: isDragging ? 'relative' as const : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-2 p-2 rounded-md bg-popover hover:bg-accent/50",
        isDragging && "bg-accent shadow-md opacity-80"
      )}
    >
      <button
        type="button"
        className="cursor-move text-muted-foreground hover:text-foreground focus:outline-none touch-none"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <Checkbox
        checked={column.getIsVisible()}
        onCheckedChange={(value) => column.toggleVisibility(!!value)}
        aria-label={`Toggle ${id}`}
      />
      <span className="text-sm font-medium flex-1 truncate">
        {typeof column.columnDef.header === 'string' 
            ? column.columnDef.header 
            : id}
      </span>
    </div>
  );
};

interface ColumnSettingsProps<TData> {
  table: Table<TData>;
}

export function ColumnSettings<TData>({ table }: ColumnSettingsProps<TData>) {
  const { t } = useTranslation();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const allColumns = table.getAllColumns();
  
  // Filter out columns that shouldn't be reordered or hidden if necessary
  // For now, we allow reordering of all columns that have an accessor or id
  // We exclude 'selection' and 'actions' from reordering if we want them fixed,
  // but TanStack table handles pinning. If we just want to reorder the "data" columns, we can filter.
  // However, usually users might want to move actions to the left.
  // Let's allow all, but maybe pin 'selection' visually if it's special.
  // For this implementation, we reorder everything that is in `columnOrder` state.
  
  const columnOrder = table.getState().columnOrder;
  
  // If columnOrder is empty, it means default order.
  // We need to construct the current order list.
  const currentOrder = columnOrder.length > 0 
    ? columnOrder 
    : allColumns.map(c => c.id);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = currentOrder.indexOf(active.id as string);
      const newIndex = currentOrder.indexOf(over.id as string);
      
      const newOrder = arrayMove(currentOrder, oldIndex, newIndex);
      table.setColumnOrder(newOrder);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-1">
        <div className="px-2 py-1.5 text-sm font-semibold text-foreground border-b border-border mb-2">
            {t('common.table.columnSettings')}
        </div>
        <SortableContext
          items={currentOrder}
          strategy={verticalListSortingStrategy}
        >
          <div className="max-h-[300px] overflow-y-auto space-y-1 pr-1">
            {currentOrder.map((colId) => {
              const column = table.getColumn(colId);
              if (!column) return null;
              // Skip if it is not hidable/sortable?
              // Usually we show all.
              return (
                <SortableColumnItem
                  key={colId}
                  id={colId}
                  column={column}
                />
              );
            })}
          </div>
        </SortableContext>
      </div>
    </DndContext>
  );
}
