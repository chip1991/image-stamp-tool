import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Checkbox } from '@/components/ui/Checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { cn } from '@/utils/cn';

// Basic Schema Field Definition
export type FieldType = 'text' | 'number' | 'email' | 'password' | 'select' | 'checkbox' | 'date';

export interface SchemaField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { label: string; value: string }[]; // For select
  placeholder?: string;
  defaultValue?: any;
  description?: string;
  span?: number; // Grid span
}

export interface SchemaFormProps {
  fields: SchemaField[];
  onSubmit: (data: any) => void;
  loading?: boolean;
  submitText?: string;
  className?: string;
  column?: 1 | 2 | 3;
}

export const SchemaForm: React.FC<SchemaFormProps> = ({
  fields,
  onSubmit,
  loading = false,
  submitText = 'Submit',
  className,
  column = 1
}) => {
  // Dynamically generate Zod schema
  const generateZodSchema = () => {
    const shape: any = {};
    fields.forEach(field => {
      let validator: any;
      
      switch (field.type) {
        case 'number':
          validator = z.preprocess((val) => Number(val), z.number());
          break;
        case 'email':
          validator = z.string().email();
          break;
        case 'checkbox':
          validator = z.boolean();
          break;
        default:
          validator = z.string();
      }

      if (field.required) {
        if (field.type === 'email' || field.type === 'text' || field.type === 'password' || field.type === 'select') {
          validator = validator.min(1, { message: `${field.label} is required` });
        }
      } else {
        validator = validator.optional();
      }

      shape[field.name] = validator;
    });
    return z.object(shape);
  };

  const schema = generateZodSchema();
  const { register, handleSubmit, formState: { errors }, setValue } = useForm<Record<string, any>>({
    resolver: zodResolver(schema),
    defaultValues: fields.reduce((acc, field) => ({ ...acc, [field.name]: field.defaultValue }), {})
  });

  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={cn("space-y-6", className)}>
      <div className={cn("grid gap-6", gridCols[column])}>
        {fields.map((field) => (
          <div 
            key={field.name} 
            className="space-y-2"
            style={field.span ? { gridColumn: `span ${field.span}` } : undefined}
          >
            <label 
              htmlFor={field.name}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            
            {field.type === 'select' ? (
              <Select 
                onValueChange={(val) => setValue(field.name, val)} 
                defaultValue={field.defaultValue}
              >
                <SelectTrigger>
                  <SelectValue placeholder={field.placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {field.options?.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : field.type === 'checkbox' ? (
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id={field.name} 
                  onCheckedChange={(checked) => setValue(field.name, checked)}
                  defaultChecked={field.defaultValue}
                />
                <label 
                  htmlFor={field.name}
                  className="text-sm text-muted-foreground"
                >
                  {field.description || field.label}
                </label>
              </div>
            ) : (
              <Input
                {...register(field.name)}
                type={field.type}
                placeholder={field.placeholder}
                disabled={loading}
              />
            )}

            {errors[field.name] && (
              <p className="text-sm font-medium text-red-500">
                {errors[field.name]?.message as string}
              </p>
            )}
            {field.description && field.type !== 'checkbox' && (
              <p className="text-xs text-muted-foreground text-gray-500">{field.description}</p>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={loading}>
          {submitText}
        </Button>
      </div>
    </form>
  );
};
