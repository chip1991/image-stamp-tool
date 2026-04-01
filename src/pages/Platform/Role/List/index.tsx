import { useState, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ColumnDef } from '@tanstack/react-table';
import { Edit, Trash2, Plus, Shield } from 'lucide-react';
import { toast } from 'sonner';

import { PageContainer } from '@/components/layouts/PageContainer';
import { ProTable } from '@/components/shared/ProTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { RoleForm } from '@/components/business/rbac/RoleForm';
import { roleService } from '@/services/roleService';
import { Role, RoleListParams } from '@/types/rbac';
import { queryClient } from '@/lib/react-query';

const PlatformRoleList = () => {
  const { t } = useTranslation();
  const [formOpen, setFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  /**
   * 处理创建角色
   */
  const handleCreate = useCallback(() => {
    setEditingRole(null);
    setFormOpen(true);
  }, []);

  /**
   * 处理编辑角色
   * @param role 角色对象
   */
  const handleEdit = useCallback((role: Role) => {
    setEditingRole(role);
    setFormOpen(true);
  }, []);

  /**
   * 处理删除角色
   * @param role 角色对象
   */
  const handleDelete = useCallback(async (role: Role) => {
    if (confirm(t('role.message.deleteConfirm', { name: role.name }))) {
      try {
        await roleService.deletePlatformRole(role.id);
        toast.success(t('role.message.deleteSuccess'));
        queryClient.invalidateQueries({ queryKey: ['platform-roles'] });
      } catch (error) {
        toast.error(t('role.message.deleteFailed'));
        console.error(error);
      }
    }
  }, [t]);

  /**
   * 处理表单提交
   * @param data 表单数据
   */
  const handleFormSubmit = useCallback(async (data: Partial<Role>) => {
    try {
      if (editingRole) {
        await roleService.updatePlatformRole(editingRole.id, data);
        toast.success(t('role.form.message.updateSuccess'));
      } else {
        await roleService.createPlatformRole({ ...data, type: 'platform' });
        toast.success(t('role.form.message.createSuccess'));
      }
      setFormOpen(false);
      setEditingRole(null);
      queryClient.invalidateQueries({ queryKey: ['platform-roles'] });
    } catch (error) {
      toast.error(t('role.form.message.updateFailed'));
      console.error(error);
    }
  }, [editingRole, t]);

  const columns = useMemo<ColumnDef<Role>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('role.table.name'),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className="font-medium">{row.original.name}</span>
          </div>
        ),
      },
      {
        accessorKey: 'code',
        header: t('role.table.code'),
        cell: ({ row }) => <Badge variant="outline">{row.original.code}</Badge>,
      },
      {
        accessorKey: 'description',
        header: t('role.table.description'),
      },
      {
        accessorKey: 'isSystem',
        header: t('role.table.type'),
        cell: ({ row }) => (
          <Badge variant={row.original.isSystem ? 'secondary' : 'default'}>
            {row.original.isSystem ? t('common.role.system', { defaultValue: 'System' }) : t('common.role.custom', { defaultValue: 'Custom' })}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: t('role.table.action'),
        cell: ({ row }) => {
          const role = row.original;
          if (role.isSystem) return <span className="text-xs text-muted-foreground">{t('common.role.systemRole', { defaultValue: 'System Role' })}</span>;
          
          return (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleEdit(role)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:text-destructive"
                onClick={() => handleDelete(role)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        },
      },
    ],
    [t, handleEdit, handleDelete]
  );

  /**
   * 获取角色列表
   * @param params 查询参数
   */
  const fetchRoles = async (params: RoleListParams) => {
    try {
      const response = await roleService.getPlatformRoles(params);
      return {
        data: response.items,
        total: response.total,
        success: true,
      };
    } catch (error) {
      console.error('Failed to fetch roles:', error);
      toast.error(t('role.message.fetchFailed'));
      return {
        data: [],
        total: 0,
        success: false,
      };
    }
  };

  return (
    <PageContainer
      title={t('role.title')}
      description={t('role.description', { defaultValue: 'Manage roles and permissions for the platform.' })}
      extra={
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          {t('role.button.create')}
        </Button>
      }
    >
      <ProTable<Role>
        columns={columns}
        request={fetchRoles}
        rowKey="id"
        queryKey="platform-roles"
        headerTitle={t('role.title')}
        options={{
          density: true,
          reload: true,
          setting: true,
        }}
      />

      <RoleForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initialData={editingRole}
        onSubmit={handleFormSubmit}
        type="platform"
      />
    </PageContainer>
  );
};

export default PlatformRoleList;
