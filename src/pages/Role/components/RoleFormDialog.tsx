import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/Form';
import { Tree } from '@/components/ui/Tree';
import { Role, Permission, CreateRoleDTO } from '@/types/role';
import { roleService } from '@/services/mockService';
import { toast } from 'sonner';

const roleSchema = z.object({
  name: z.string().min(2, 'Role name must be at least 2 characters'),
  code: z.string().min(2, 'Role code must be at least 2 characters'),
  description: z.string().optional(),
});

interface RoleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: Role | null;
  onSuccess: () => void;
}

export const RoleFormDialog: React.FC<RoleFormDialogProps> = ({
  open,
  onOpenChange,
  role,
  onSuccess
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [checkedPermissions, setCheckedPermissions] = useState<string[]>([]);

  const form = useForm<z.infer<typeof roleSchema>>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: '',
      code: '',
      description: '',
    },
  });

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const response = await roleService.getPermissions();
        setPermissions(response.data);
      } catch (error) {
        console.error('Failed to fetch permissions', error);
      }
    };
    fetchPermissions();
  }, []);

  useEffect(() => {
    if (open) {
      if (role) {
        form.reset({
          name: role.name,
          code: role.code,
          description: role.description || '',
        });
        setCheckedPermissions(role.permissionIds || []);
      } else {
        form.reset({
          name: '',
          code: '',
          description: '',
        });
        setCheckedPermissions([]);
      }
    }
  }, [open, role, form]);

  const onSubmit = async (values: z.infer<typeof roleSchema>) => {
    try {
      setLoading(true);
      const data: CreateRoleDTO = {
        ...values,
        permissionIds: checkedPermissions,
        status: 'active'
      };

      if (role) {
        await roleService.updateRole(role.id, data);
        toast.success('Role updated successfully');
      } else {
        await roleService.createRole(data);
        toast.success('Role created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      toast.error(role ? 'Failed to update role' : 'Failed to create role');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{role ? t('role.form.title.edit') : t('role.form.title.create')}</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                    <Input placeholder={t('role.form.code.placeholder')} {...field} disabled={!!role} />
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
                  <FormLabel>{t('role.form.description.label')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('role.form.description.placeholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>{t('role.form.permissions.label')}</FormLabel>
              <div className="border rounded-md max-h-[300px] overflow-y-auto">
                <Tree 
                  treeData={permissions} 
                  checkable 
                  checkedKeys={checkedPermissions}
                  onCheck={setCheckedPermissions}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t('common.action.cancel')}
              </Button>
              <Button type="submit" loading={loading}>
                {role ? t('common.action.update') : t('common.action.create')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
