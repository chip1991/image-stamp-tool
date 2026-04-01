import React, { useEffect, useMemo } from 'react';
import { useForm, Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { InputNumber } from '@/components/ui/InputNumber';

type FormValues = {
  name: string;
  code: string;
  parentId: string | null;
  order: number;
  leaderId?: string;
  description?: string;
};

interface DepartmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: any | null;
  onSubmit: (data: FormValues) => Promise<void>;
  departments: any[];
  loading?: boolean;
}

export const DepartmentForm: React.FC<DepartmentFormProps> = ({
  open,
  onOpenChange,
  initialData,
  onSubmit,
  departments,
  loading = false,
}) => {
  const { t } = useTranslation();

  /**
   * 表单验证Schema
   */
  const formSchema = useMemo(
    () =>
      z.object({
        name: z.string().min(2, t('organization.department.form.name.error.min')),
        code: z.string().min(2, t('organization.department.form.code.error.min')),
        parentId: z.string().nullable(),
        order: z.number().min(0),
        leaderId: z.string().optional(),
        description: z.string().optional(),
      }),
    [t]
  );
  
  /**
   * 初始化表单
   */
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as Resolver<FormValues>,
    defaultValues: {
      name: '',
      code: '',
      parentId: null,
      order: 0,
      leaderId: '',
      description: '',
    },
  });

  /**
   * 当对话框打开或初始数据变化时，重置表单
   */
  useEffect(() => {
    if (open) {
      if (initialData) {
        form.reset({
          name: initialData.name,
          code: initialData.code || '',
          parentId: initialData.parentId,
          order: initialData.order || 0,
          leaderId: initialData.leaderId || '',
          description: initialData.description || '',
        });
      } else {
        form.reset({
          name: '',
          code: '',
          parentId: null,
          order: 0,
          leaderId: '',
          description: '',
        });
      }
    }
  }, [open, initialData, form]);

  /**
   * 处理表单提交
   * @param values 表单值
   */
  const handleSubmit = async (values: FormValues) => {
    await onSubmit(values);
    onOpenChange(false);
  };

  /**
   * 生成父部门选项
   * 过滤掉自身，防止循环引用
   */
  const parentOptions = useMemo(() => {
    const availableParents = departments.filter(d => {
        if (!initialData) return true;
        if (d.id === initialData.id) return false;
        return true;
    });
    return availableParents;
  }, [departments, initialData]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {initialData
              ? t('organization.department.form.title.edit')
              : t('organization.department.form.title.create')}
          </DialogTitle>
          <DialogDescription>
            {initialData
              ? t('organization.department.form.description.edit')
              : t('organization.department.form.description.create')}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="parentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('organization.department.form.parent.label')}</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(value === 'root' ? null : value)}
                    value={field.value || 'root'}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('organization.department.form.parent.placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="root">{t('organization.department.form.parent.root')}</SelectItem>
                      {parentOptions.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('organization.department.name.label')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('organization.department.name.placeholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('organization.department.code.label')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('organization.department.code.placeholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="order"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('organization.department.form.order.label')}</FormLabel>
                    <FormControl>
                      <InputNumber
                        min={0}
                        {...field}
                        onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                          field.onChange(event.target.valueAsNumber)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="leaderId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('organization.department.manager.label')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('organization.department.manager.placeholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('organization.department.description.label')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('organization.department.description.placeholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t('common.action.cancel')}
              </Button>
              <Button type="submit" loading={loading}>
                {t('common.action.submit')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
