import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Edit, Trash2, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { ColumnDef } from '@tanstack/react-table';

import { PageContainer } from '@/components/layouts/PageContainer';
import { Tree, TreeNode } from '@/components/ui/Tree';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

import { ProTable } from '@/components/shared/ProTable';

import { platformOrgService } from '@/services/platformOrgService';

import { DepartmentForm } from './components/DepartmentForm';

type DepartmentFormValues = {
  name: string;
  code: string;
  parentId: string | null;
  order: number;
  leaderId?: string;
  description?: string;
};

/**
 * 将扁平的部门列表构建为树形结构
 * @param items 部门列表
 * @returns 树形结构的部门节点
 */
const buildTree = (items: any[]): TreeNode[] => {
  const map = new Map<string, TreeNode>();
  const roots: TreeNode[] = [];
  
  items.forEach(item => {
    map.set(item.id, { ...item, children: [] });
  });
  
  items.sort((a, b) => a.order - b.order).forEach(item => {
    const node = map.get(item.id)!;
    if (item.parentId && map.has(item.parentId)) {
      map.get(item.parentId)!.children!.push(node);
    } else {
      roots.push(node);
    }
  });
  
  return roots;
};

/**
 * 根据关键词过滤树形结构
 * @param nodes 树形节点
 * @param query 搜索关键词
 * @returns 过滤后的树形节点
 */
const filterTree = (nodes: TreeNode[], query: string): TreeNode[] => {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return nodes;
  return nodes.reduce<TreeNode[]>((acc, node) => {
    const children = node.children ? filterTree(node.children, keyword) : [];
    const isMatch = node.name.toLowerCase().includes(keyword);
    if (isMatch || children.length > 0) {
      acc.push({ ...node, children });
    }
    return acc;
  }, []);
};

/**
 * 收集指定节点及其所有子节点的ID
 * @param nodes 树形节点
 * @param targetId 目标节点ID
 * @returns 节点ID列表
 */
const collectSubtreeIds = (nodes: TreeNode[], targetId: string): string[] => {
  for (const node of nodes) {
    if (node.id === targetId) {
      const collectNodeIds = (current: TreeNode): string[] => {
        const children = current.children || [];
        return [current.id, ...children.flatMap(collectNodeIds)];
      };
      return collectNodeIds(node);
    }
    if (node.children) {
      const result = collectSubtreeIds(node.children, targetId);
      if (result.length > 0) {
        return result;
      }
    }
  }
  return [];
};

const PlatformOrganization = () => {
  const { t } = useTranslation();
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  /**
   * 获取部门列表数据
   */
  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await platformOrgService.getDepartments();
      setDepartments(data);
      const roots = data.filter(d => !d.parentId);
      setSelectedKeys(roots.length > 0 ? [roots[0].id] : []);
    } catch (error) {
      console.error(error);
      toast.error(t('organization.department.message.fetchFailed'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  /**
   * 组件挂载或租户切换时获取部门数据
   */
  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const treeData = useMemo(() => buildTree(departments), [departments]);
  const filteredTreeData = useMemo(() => filterTree(treeData, searchQuery), [treeData, searchQuery]);

  const totalCount = useMemo(() => departments.length, [departments]);
  const selectedSubtreeIds = useMemo(() => {
    if (selectedKeys.length === 0) return [];
    return collectSubtreeIds(treeData, selectedKeys[0]);
  }, [selectedKeys, treeData]);
  const filteredDepartments = useMemo(() => {
    if (selectedSubtreeIds.length === 0) return departments;
    return departments.filter(dept => selectedSubtreeIds.includes(dept.id));
  }, [departments, selectedSubtreeIds]);
  const departmentNameMap = useMemo(() => {
    const map = new Map<string, string>();
    departments.forEach((dept) => map.set(dept.id, dept.name));
    return map;
  }, [departments]);


  /**
   * 处理创建部门按钮点击
   */
  const handleCreate = useCallback(() => {
    setEditingDepartment(null);
    setFormOpen(true);
  }, []);

  /**
   * 处理编辑部门按钮点击
   * @param dept 要编辑的部门
   */
  const handleEdit = useCallback((dept: any) => {
    setEditingDepartment(dept);
    setFormOpen(true);
  }, []);

  /**
   * 处理删除部门按钮点击
   * @param dept 要删除的部门
   */
  const handleDelete = useCallback(async (dept: any) => {
    if (window.confirm(t('organization.department.message.deleteConfirm', { name: dept.name }))) {
      try {
        await platformOrgService.deleteDepartment(dept.id);
        toast.success(t('organization.department.message.deleteSuccess'));
        fetchDepartments();
        if (selectedKeys.includes(dept.id)) {
          setSelectedKeys([]);
        }
      } catch {
        toast.error(t('organization.department.message.deleteFailed'));
      }
    }
  }, [fetchDepartments, selectedKeys, t]);

  /**
   * 处理表单提交（创建或更新部门）
   * @param data 表单数据
   */
  const handleFormSubmit = useCallback(async (data: DepartmentFormValues) => {
    try {
      if (editingDepartment) {
        await platformOrgService.updateDepartment(editingDepartment.id, data);
        toast.success(t('organization.department.message.updateSuccess'));
      } else {
        await platformOrgService.createDepartment(data);
        toast.success(t('organization.department.message.createSuccess'));
      }
      fetchDepartments();
    } catch {
      toast.error(t('common.message.operationFailed'));
    }
  }, [editingDepartment, fetchDepartments, t]);

  /**
   * 渲染树形节点标题
   * @param node 树形节点
   * @returns 渲染的JSX
   */
  const renderTreeTitle = (node: TreeNode) => {
    return (
      <div className="flex items-center justify-between group/item w-full pr-2">
        <span>{node.name}</span>
        <div className="opacity-0 group-hover/item:opacity-100 transition-opacity flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(node);
            }}
          >
            <Edit className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-red-500 hover:text-red-600"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(node);
            }}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
    );
  };

  /**
   * 定义表格列配置
   */
  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      accessorKey: 'name',
      header: t('organization.department.name.label'),
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          {row.original.code && (
            <span className="text-xs text-muted-foreground">{row.original.code}</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'parentId',
      header: t('organization.department.detail.parentId'),
      cell: ({ getValue }) => {
        const parentId = getValue() as string | null;
        if (!parentId) return t('organization.department.detail.root');
        return departmentNameMap.get(parentId) || parentId;
      },
    },
    {
      accessorKey: 'order',
      header: t('organization.department.detail.order'),
    },
    {
      accessorKey: 'createdAt',
      header: t('organization.department.table.createdAt'),
      cell: ({ getValue }) => {
        const value = getValue() as string;
        return new Date(value).toLocaleDateString();
      },
    },
    {
      id: 'actions',
      header: t('common.table.actions'),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEdit(row.original)}>
            {t('common.action.edit')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:text-red-700"
            onClick={() => handleDelete(row.original)}
          >
            {t('common.action.delete')}
          </Button>
        </div>
      ),
    },
  ], [departmentNameMap, handleDelete, handleEdit, t]);

  return (
    <PageContainer
      title={t('organization.title')}
      description={t('organization.description')}
      extra={
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          {t('organization.department.add')}
        </Button>
      }
    >
      <div className="h-[calc(100vh-200px)] flex gap-4">
        <div className="w-[280px] shrink-0 border border-border/60 rounded-lg bg-card overflow-hidden">
          <div className="h-full flex flex-col bg-muted/20">
            <div className="p-4 border-b bg-background">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{t('organization.department.title')}</p>
                    <p className="text-xs text-muted-foreground">{t('organization.department.searchPlaceholder')}</p>
                  </div>
                  <Badge variant="secondary">{totalCount}</Badge>
                </div>
              </div>
              <div className="relative mt-3">
                <Building2 className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="pl-9"
                  placeholder={t('organization.department.searchPlaceholder')}
                />
              </div>
            </div>
            <div className="flex-1 overflow-auto p-2">
              {loading ? (
                <div className="p-4 text-center text-sm text-muted-foreground">{t('common.loading')}</div>
              ) : departments.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">{t('organization.department.empty')}</div>
              ) : filteredTreeData.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">{t('organization.department.searchEmpty')}</div>
              ) : (
                <Tree
                  treeData={filteredTreeData}
                  selectedKeys={selectedKeys}
                  onSelect={(keys) => setSelectedKeys(keys)}
                  titleRender={renderTreeTitle}
                  className="border-0 bg-transparent"
                />
              )}
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0 border border-border/60 rounded-lg bg-card overflow-auto">
          <ProTable<any>
            columns={columns}
            request={async (params) => {
              const { page, pageSize } = params;
              const start = (page - 1) * pageSize;
              const end = start + pageSize;
              return {
                data: filteredDepartments.slice(start, end),
                total: filteredDepartments.length,
                success: true,
              };
            }}
            rowKey="id"
            queryKey={`platform-organization-${selectedKeys[0] || 'all'}`}
            headerTitle={t('organization.department.title')}
          />
          {!loading && filteredDepartments.length === 0 && (
            <div className="h-[240px] flex flex-col items-center justify-center text-muted-foreground border border-dashed rounded-lg m-6">
              <Building2 className="h-12 w-12 mb-3 opacity-20" />
              <p>{t('organization.department.empty')}</p>
            </div>
          )}
        </div>
      </div>

      <DepartmentForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initialData={editingDepartment}
        onSubmit={handleFormSubmit}
        departments={departments}
      />
    </PageContainer>
  );
};

export default PlatformOrganization;
