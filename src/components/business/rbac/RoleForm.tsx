import React, { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Role, Permission } from '@/types/rbac';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Checkbox } from '@/components/ui/Checkbox';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { roleService } from '@/services/roleService';

interface RoleFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Role | null;
  onSubmit: (data: Partial<Role>) => Promise<void>;
  loading?: boolean;
  type: 'platform' | 'tenant';
}

export const RoleForm: React.FC<RoleFormProps> = ({
  open,
  onOpenChange,
  initialData,
  onSubmit,
  loading,
  type,
}) => {
  const { t } = useTranslation();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  /**
   * 表单验证schema
   */
  const formSchema = z.object({
    name: z.string().min(2, t('role.form.name.error.min')),
    code: z.string().min(2, t('role.form.code.error.min')),
    description: z.string().optional(),
    permissions: z.array(z.string()),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      code: '',
      description: '',
      permissions: [],
    },
  });

  /**
   * 获取权限列表
   */
  const fetchPermissions = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await roleService.getPermissions();
      setPermissions(data.filter(p => type === 'platform' ? p.group !== 'tenant_only' : p.group !== 'platform_only'));
    } catch (error) {
      console.error('Failed to fetch permissions', error);
      toast.error(t('role.form.message.fetchFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [type, t]);

  useEffect(() => {
    if (open) {
      fetchPermissions();
    }
  }, [open, fetchPermissions]);

  /**
   * 重置表单数据
   */
  useEffect(() => {
    if (open) {
      form.reset({
        name: initialData?.name || '',
        code: initialData?.code || '',
        description: initialData?.description || '',
        permissions: initialData?.permissions || [],
      });
    }
  }, [initialData, open, form]);

  /**
   * 处理表单提交
   * @param values 表单值
   */
  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to submit form:', error);
      toast.error(t('role.form.message.saveFailed'));
    }
  };

  /**
   * 处理对话框关闭
   * @param newOpen 新的打开状态
   */
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      form.reset();
    }
    onOpenChange(newOpen);
  };

  /**
   * 按分组组织权限
   */
  const groupedPermissions = permissions.reduce((acc, perm) => {
    if (!acc[perm.group]) acc[perm.group] = [];
    acc[perm.group].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{initialData ? t('role.form.title.edit') : t('role.form.title.create')}</DialogTitle>
          <DialogDescription>
            {initialData ? t('role.form.description.edit') : t('role.form.description.create')}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 flex-1 overflow-auto p-1">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('role.form.name.label')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('role.form.name.placeholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('role.form.code.label')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('role.form.code.placeholder')} {...field} disabled={!!initialData} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('role.form.description.label')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('role.form.description.placeholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="permissions"
              render={() => (
                <FormItem>
                  <FormLabel>{t('role.form.permissions.label')}</FormLabel>
                  <ScrollArea className="h-[300px] rounded-md border p-4">
                    {isLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-muted-foreground">{t('common.table.loading')}</div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {Object.entries(groupedPermissions).map(([group, perms]) => (
                          <div key={group}>
                            <h4 className="mb-2 text-sm font-semibold capitalize text-muted-foreground">
                              {t(`role.permission.group.${group}`, group)}
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                              {perms.map((perm) => (
                                <FormField
                                  key={perm.id}
                                  control={form.control}
                                  name="permissions"
                                  render={({ field }) => {
                                    return (
                                      <FormItem
                                        key={perm.id}
                                        className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-2"
                                      >
                                        <FormControl>
                                          <Checkbox
                                            checked={field.value?.includes(perm.id)}
                                            onCheckedChange={(checked) => {
                                              return checked
                                                ? field.onChange([...field.value, perm.id])
                                                : field.onChange(
                                                    field.value?.filter(
                                                      (value) => value !== perm.id
                                                    )
                                                  )
                                            }}
                                          />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                          <FormLabel className="text-sm font-normal">
                                            {perm.name}
                                          </FormLabel>
                                          {perm.description && (
                                            <p className="text-xs text-muted-foreground">
                                              {perm.description}
                                            </p>
                                          )}
                                        </div>
                                      </FormItem>
                                    )
                                  }}
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                {t('common.action.cancel')}
              </Button>
              <Button type="submit" loading={loading}>
                {initialData ? t('common.action.update') : t('common.action.create')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
