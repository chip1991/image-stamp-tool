import { useState } from 'react';
import { 
  useReactTable, 
  getCoreRowModel, 
  flexRender, 
  ColumnDef 
} from '@tanstack/react-table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/Table';
import { Check, X, Pencil, Trash2, Plus } from 'lucide-react';
import { cn } from '@/utils/cn';

interface EditableTableProps<T> {
  columns: ColumnDef<T, any>[];
  data: T[];
  onSave?: (data: T[]) => void;
  className?: string;
}

export const EditableTable = <T extends { id: string | number }>({
  columns: initialColumns,
  data: initialData,
  onSave,
  className
}: EditableTableProps<T>) => {
  const [data, setData] = useState<T[]>(initialData);
  const [editingRowId, setEditingRowId] = useState<string | number | null>(null);
  const [editingData, setEditingData] = useState<T | null>(null);

  // Helper to update editing data
  const handleEditChange = (key: keyof T, value: any) => {
    if (editingData) {
      setEditingData({ ...editingData, [key]: value });
    }
  };

  // Add action column
  const columns = [
    ...initialColumns.map(col => ({
      ...col,
      cell: ({ row, getValue, column }: any) => {
        const isEditing = row.original.id === editingRowId;
        if (isEditing) {
          return (
            <Input
              value={editingData?.[column.id as keyof T] as string}
              onChange={(e) => handleEditChange(column.id as keyof T, e.target.value)}
              className="h-8"
            />
          );
        }
        return getValue();
      }
    })),
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }: any) => {
        const isEditing = row.original.id === editingRowId;
        return (
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                  onClick={() => {
                    const newData = data.map(item => item.id === editingData!.id ? editingData! : item);
                    setData(newData);
                    setEditingRowId(null);
                    setEditingData(null);
                    onSave?.(newData);
                  }}
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => {
                    setEditingRowId(null);
                    setEditingData(null);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8"
                  onClick={() => {
                    setEditingRowId(row.original.id);
                    setEditingData({ ...row.original });
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => {
                     const newData = data.filter(item => item.id !== row.original.id);
                     setData(newData);
                     onSave?.(newData);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        );
      }
    }
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className={cn("space-y-4", className)}>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <TableHead key={header.id}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map(row => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Button 
        variant="outline" 
        className="w-full border-dashed"
        onClick={() => {
          // Simple add mock
          const newId = Math.max(...data.map(d => Number(d.id))) + 1;
          const newItem: any = { id: newId };
          initialColumns.forEach((col: any) => {
             if (col.accessorKey) newItem[col.accessorKey] = '';
          });
          const newData = [...data, newItem];
          setData(newData);
          setEditingRowId(newId);
          setEditingData(newItem);
        }}
      >
        <Plus className="mr-2 h-4 w-4" /> Add Row
      </Button>
    </div>
  );
};
