import React from 'react';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { GripVertical } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface DragSortTableProps<T> {
  columns: {
    title: string;
    dataIndex: keyof T;
    key?: string;
    width?: number | string;
    render?: (value: any, record: T) => React.ReactNode;
  }[];
  dataSource: T[];
  rowKey: keyof T; // Must provide a unique key
  onDragEnd: (newDataSource: T[]) => void;
  className?: string;
}

interface SortableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  'data-row-key': string;
}

const SortableRow = ({ children, ...props }: SortableRowProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props['data-row-key'] });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 'auto',
    position: isDragging ? 'relative' as const : undefined,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      className={cn(isDragging && "bg-blue-50 shadow-lg opacity-80")}
      {...props}
    >
      {/* We need to pass listeners to the drag handle, but here we attach to the whole row or specific handle? 
          For simplicity, let's look for a handle inside children or pass listeners to a context if needed.
          Actually, let's attach listeners to a specific Handle cell if we want handle-only drag.
          But SortableRow wraps the whole TR. 
          
          Let's create a Context to pass listeners down to the handle cell.
      */}
      <DragHandleContext.Provider value={{ attributes, listeners }}>
        {children}
      </DragHandleContext.Provider>
    </TableRow>
  );
};

const DragHandleContext = React.createContext<{
  attributes: any;
  listeners: any;
} | null>(null);

export const DragHandle: React.FC = () => {
  const context = React.useContext(DragHandleContext);
  if (!context) return null;
  const { attributes, listeners } = context;
  
  return (
    <button
      type="button"
      className="cursor-move text-gray-400 hover:text-gray-600 focus:outline-none touch-none"
      {...attributes}
      {...listeners}
    >
      <GripVertical className="w-4 h-4" />
    </button>
  );
};

export function DragSortTable<T>({
  columns,
  dataSource,
  rowKey,
  onDragEnd,
  className,
}: DragSortTableProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = dataSource.findIndex((item) => String(item[rowKey]) === active.id);
      const newIndex = dataSource.findIndex((item) => String(item[rowKey]) === over.id);
      
      onDragEnd(arrayMove(dataSource, oldIndex, newIndex));
    }
  };

  return (
    <DndContext 
      sensors={sensors} 
      collisionDetection={closestCenter} 
      onDragEnd={handleDragEnd}
    >
      <Table className={className}>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]"></TableHead> {/* Drag Handle Column */}
            {columns.map((col) => (
              <TableHead key={String(col.key || col.dataIndex)} style={{ width: col.width }}>
                {col.title}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <SortableContext
            items={dataSource.map((item) => String(item[rowKey]))}
            strategy={verticalListSortingStrategy}
          >
            {dataSource.map((item) => (
              <SortableRow key={String(item[rowKey])} data-row-key={String(item[rowKey])}>
                <TableCell>
                  <DragHandle />
                </TableCell>
                {columns.map((col) => (
                  <TableCell key={String(col.key || col.dataIndex)}>
                    {col.render ? col.render(item[col.dataIndex], item) : String(item[col.dataIndex])}
                  </TableCell>
                ))}
              </SortableRow>
            ))}
          </SortableContext>
        </TableBody>
      </Table>
    </DndContext>
  );
}
