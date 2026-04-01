import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Pencil, Trash2, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { PageContainer } from '@/components/layouts/PageContainer';
import { Access } from '@/components/business/Access';
import { Role } from '@/types/role';
import { roleService } from '@/services/mockService';
import { RoleFormDialog } from '../components/RoleFormDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';

export const RoleList = () => {
  const { t } = useTranslation();
  const [data, setData] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await roleService.getRoles();
      setData(response.data);
    } catch (error) {
      console.error(error);
      toast.error(t('role.message.fetchFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleCreate = () => {
    setSelectedRole(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (role: Role) => {
    setSelectedRole(role);
    setIsDialogOpen(true);
  };

  const handleDelete = async (role: Role) => {
    if (confirm(t('role.message.deleteConfirm', { name: role.name }))) {
      try {
        await roleService.deleteRole(role.id);
        toast.success(t('role.message.deleteSuccess'));
        fetchRoles();
      } catch (error) {
        console.error(error);
        toast.error(t('role.message.deleteFailed'));
      }
    }
  };

  const columns: ColumnDef<Role>[] = [
    {
      accessorKey: 'name',
      header: t('role.table.name'),
      cell: ({ row }) => <div className="font-medium">{row.getValue('name')}</div>,
    },
    {
      accessorKey: 'code',
      header: t('role.table.code'),
      cell: ({ row }) => <Badge variant="outline">{row.getValue('code')}</Badge>,
    },
    {
      accessorKey: 'description',
      header: t('role.table.description'),
    },
    {
      accessorKey: 'status',
      header: t('role.table.status'),
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        return (
          <Badge variant={status === 'active' ? 'default' : 'secondary'}>
            {t(`common.status.${status}`)}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: t('role.table.createdAt'),
      cell: ({ row }) => new Date(row.getValue('createdAt')).toLocaleDateString(),
    },
    {
      id: 'actions',
      header: t('role.table.action'),
      cell: ({ row }) => {
        const role = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">{t('user.table.action.openMenu')}</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t('role.table.action')}</DropdownMenuLabel>
              <Access accessible="admin">
                <DropdownMenuItem onClick={() => handleEdit(role)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  {t('user.table.action.edit')}
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleDelete(role)} 
                  className="text-red-600 focus:text-red-600"
                  disabled={role.code === 'admin'} // Prevent deleting admin role
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t('user.table.action.delete')}
                </DropdownMenuItem>
              </Access>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <PageContainer
      title={t('role.title')}
      breadcrumb={[{ title: t('menu.dashboard'), href: '/' }, { title: t('role.breadcrumb.roles') }]}
      extra={
        <Access accessible="admin">
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" /> {t('role.button.create')}
          </Button>
        </Access>
      }
      loading={loading}
    >
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden p-6">
        <DataTable columns={columns} data={data} />
      </div>

      <RoleFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        role={selectedRole}
        onSuccess={fetchRoles}
      />
    </PageContainer>
  );
};
