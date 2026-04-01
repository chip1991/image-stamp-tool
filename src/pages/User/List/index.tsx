import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ColumnDef } from '@tanstack/react-table';
import { Edit, Trash2, Plus, MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

import { ProTable } from '@/components/shared/ProTable';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/DropdownMenu';
import { UserFormDialog } from '../components/UserFormDialog';

import { PageContainer } from '@/components/layouts';
import { Access } from '@/components/business';
import { User } from '@/types/user';
import { userService } from '@/services/userService';
import { queryClient } from '@/lib/react-query';

export const UserList = () => {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const handleCreate = () => {
    setSelectedUser(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm(t('user.message.deleteConfirm'))) {
      try {
        await userService.deleteUser(id);
        toast.success(t('user.message.deleteSuccess'));
        queryClient.invalidateQueries({ queryKey: ['users'] });
      } catch (error) {
        console.error(error);
        toast.error(t('user.message.deleteFailed'));
      }
    }
  };

  const columns: ColumnDef<User>[] = useMemo(() => [
    {
      accessorKey: 'name',
      header: t('user.table.user'),
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center gap-3">
            <Avatar 
              src={user.avatar} 
              fallback={user.name.substring(0, 2).toUpperCase()} 
            />
            <div className="flex flex-col">
              <span className="font-medium">{user.name}</span>
              <span className="text-xs text-muted-foreground">{user.email}</span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'roleName',
      header: t('user.table.role'),
      cell: ({ row }) => {
        return <Badge variant="default">{row.original.roleName}</Badge>;
      },
    },
    {
      accessorKey: 'status',
      header: t('user.table.status'),
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        const variants: Record<string, "default" | "success" | "warning" | "danger"> = {
          active: 'success',
          inactive: 'warning',
          banned: 'danger',
          suspended: 'warning'
        };
        return <Badge variant={variants[status] || 'default'}>{t(`common.status.${status}`)}</Badge>;
      },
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
                <span className="sr-only">{t('user.table.action.openMenu')}</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEdit(user)}>
                <Edit className="mr-2 h-4 w-4" /> {t('user.table.action.edit')}
              </DropdownMenuItem>
              <Access accessible="admin">
                <DropdownMenuItem onClick={() => handleDelete(user.id)} className="text-red-600">
                  <Trash2 className="mr-2 h-4 w-4" /> {t('user.table.action.delete')}
                </DropdownMenuItem>
              </Access>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ], [t]);

  const breadcrumb = [
    { title: t('menu.dashboard'), href: '/dashboard' },
    { title: t('user.breadcrumb.system') },
    { title: t('user.breadcrumb.users') }
  ];

  return (
    <PageContainer
      title={t('user.title')}
      breadcrumb={breadcrumb}
    >
      <ProTable<User>
        columns={columns}
        request={async (params) => {
           const { page, pageSize, sorting, filters } = params;
           const sortField = sorting?.[0]?.id;
           const sortOrder = sorting?.[0]?.desc ? 'desc' : 'asc';
           const search = filters?.find(f => f.id === 'search')?.value as string;

           const res = await userService.getUsers({
             page,
             pageSize,
             sortField,
             sortOrder,
             search
           });
           
           return {
             data: res.data,
             total: res.total,
             success: res.success
           };
        }}
        queryKey="users"
        rowKey="id"
        toolBarRender={() => (
           <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" /> {t('user.button.add')}
           </Button>
        )}
      />

      <UserFormDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        user={selectedUser}
        onSuccess={() => {
           queryClient.invalidateQueries({ queryKey: ['users'] });
        }}
      />
    </PageContainer>
  );
};
