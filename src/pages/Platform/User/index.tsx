import { useState, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ColumnDef } from '@tanstack/react-table';
import { Edit, Trash2, MoreHorizontal, Plus, Power, PauseCircle } from 'lucide-react';
import { toast } from 'sonner';

import { PageContainer } from '@/components/layouts';
import { ProTable } from '@/components/shared/ProTable';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/DropdownMenu';
import { mockPlatformUsers, PlatformUser as PlatformUserType } from '@/mocks/platformUserData';
import { UserFormDialog } from './components/UserFormDialog';
import { userService } from '@/services/userService';
import { queryClient } from '@/lib/react-query';
import { UserStatus } from '@/types/user';

const PlatformUserPage = () => {
  const { t } = useTranslation();
  const userType = 'platform';
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<PlatformUserType | null>(null);

  /**
   * 处理创建用户
   */
  const handleCreate = useCallback(() => {
    setSelectedUser(null);
    setIsDialogOpen(true);
  }, []);

  /**
   * 处理编辑用户
   * @param user 用户对象
   */
  const handleEdit = useCallback((user: PlatformUserType) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
  }, []);

  /**
   * 处理删除用户
   * @param id 用户ID
   */
  const handleDelete = useCallback(async (id: string) => {
    if (confirm(t('user.message.deleteConfirm', '确定要删除此用户吗？'))) {
      try {
        await userService.deletePlatformUser(id);
        toast.success(t('user.message.deleteSuccess', '用户删除成功'));
        queryClient.invalidateQueries({ queryKey: [`platform-users-${userType}`] });
      } catch (error) {
        console.error(error);
        toast.error(t('user.message.deleteFailed', '用户删除失败'));
      }
    }
  }, [t, userType]);

  /**
   * 处理切换用户状态
   * @param id 用户ID
   * @param currentStatus 当前状态
   */
  const handleToggleStatus = useCallback(async (id: string, currentStatus: UserStatus) => {
    let newStatus: UserStatus;
    let statusLabel: string;
    
    if (currentStatus === 'active') {
      newStatus = 'inactive';
      statusLabel = t('common.status.inactive', '非活跃');
    } else {
      newStatus = 'active';
      statusLabel = t('common.status.active', '活跃');
    }

    try {
      await userService.toggleUserStatus(id, newStatus);
      toast.success(t('user.message.statusChanged', '用户状态已变更为 {{status}}', { status: statusLabel }));
      queryClient.invalidateQueries({ queryKey: [`platform-users-${userType}`] });
    } catch (error) {
      console.error(error);
      toast.error(t('user.message.statusChangeFailed', '用户状态变更失败'));
    }
  }, [t, userType]);

  /**
   * 获取状态切换图标
   * @param status 当前状态
   */
  const getStatusToggleIcon = (status: UserStatus) => {
    switch (status) {
      case 'active':
        return <PauseCircle className="mr-2 h-4 w-4" />;
      case 'inactive':
        return <Power className="mr-2 h-4 w-4" />;
      case 'suspended':
        return <Power className="mr-2 h-4 w-4" />;
      case 'banned':
        return <Power className="mr-2 h-4 w-4" />;
      default:
        return <Power className="mr-2 h-4 w-4" />;
    }
  };

  /**
   * 获取状态切换标签
   * @param status 当前状态
   */
  const getStatusToggleLabel = (status: UserStatus) => {
    switch (status) {
      case 'active':
        return t('user.action.deactivate', '停用');
      case 'inactive':
        return t('user.action.activate', '启用');
      case 'suspended':
        return t('user.action.unsuspend', '恢复');
      case 'banned':
        return t('user.action.unban', '解除封禁');
      default:
        return t('user.action.toggleStatus', '切换状态');
    }
  };

  const columns: ColumnDef<PlatformUserType>[] = useMemo(() => [
    {
        accessorKey: 'name',
        header: t('user.table.name'),
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                <Avatar 
                    className="h-8 w-8" 
                    src={row.original.avatar}
                    fallback={row.original.name[0]}
                />
                <div className="flex flex-col">
                    <span className="font-medium">{row.original.name}</span>
                    <span className="text-xs text-muted-foreground">{row.original.email}</span>
                </div>
            </div>
        )
    },
    {
        accessorKey: 'roleName',
        header: t('user.table.role'),
    },

    {
        accessorKey: 'status',
        header: t('user.table.status'),
        cell: ({ row }) => {
            const status = row.original.status;
            const variants: Record<string, "default" | "success" | "warning" | "danger"> = {
                active: 'success',
                inactive: 'warning',
                suspended: 'danger',
                banned: 'danger'
            };
            return <Badge variant={variants[status] || 'default'}>{t(`common.status.${status}`)}</Badge>;
        }
    },
    {
        accessorKey: 'createdAt',
        header: t('user.table.createdAt'),
    },
    {
        id: 'actions',
        meta: {
            className: "sticky right-0 bg-card group-hover:bg-muted/50 z-10 border-l border-border"
        },
        cell: ({ row }) => {
            const user = row.original;
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">{t('common.action.edit', '编辑')}</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(user)}>
                            <Edit className="mr-2 h-4 w-4" />
                            {t('common.action.edit', '编辑')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleToggleStatus(user.id, user.status)}>
                            {getStatusToggleIcon(user.status)}
                            {getStatusToggleLabel(user.status)}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(user.id)}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t('common.action.delete', '删除')}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        }
    }
  ], [t, handleEdit, handleDelete, handleToggleStatus]);

  const request = async (params: { page: number; pageSize: number }) => {
     try {
        const result = await userService.getPlatformUsers({
            page: params.page,
            pageSize: params.pageSize,
            userType: 'platform'
        });
        return result;
     } catch (error) {
        console.error('Failed to fetch users, using mock data:', error);
        await new Promise(resolve => setTimeout(resolve, 300));
        const dataSource = mockPlatformUsers;
        const start = (params.page - 1) * params.pageSize;
        const end = start + params.pageSize;
        return {
            data: dataSource.slice(start, end),
            total: dataSource.length,
            success: true
        };
     }
  };

  return (
    <PageContainer title={t('menu.users')} description={t('user.platform.description')}>


       <ProTable<PlatformUserType>
          columns={columns}
          request={request}
          rowKey="id"
          queryKey={`platform-users`}
          headerTitle={t('user.list.platform')}
          options={{
              density: true,
              reload: true,
              setting: true,
          }}
          toolBarRender={() => (
              <Button key="create" onClick={handleCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  {t('user.form.title.create', '创建用户')}
              </Button>
          )}
       />

       <UserFormDialog 
          open={isDialogOpen} 
          onOpenChange={setIsDialogOpen} 
          initialData={selectedUser}
          userType="platform"
          onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: [`platform-users`] });
          }}
       />
    </PageContainer>
  );
};

export default PlatformUserPage;
