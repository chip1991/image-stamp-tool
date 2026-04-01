import { apiClient } from '@/lib/api-client';
import { Role, RoleListParams, RoleListResponse, Permission } from '@/types/rbac';

export const roleService = {
  /**
   * 获取平台角色列表
   * @param params 查询参数
   * @returns 角色列表响应
   */
  getPlatformRoles: async (params: RoleListParams): Promise<RoleListResponse> => {
    return await apiClient.get('/platform/roles', { params });
  },

  /**
   * 创建平台角色
   * @param data 角色数据
   * @returns 创建的角色
   */
  createPlatformRole: async (data: Partial<Role>): Promise<Role> => {
    return await apiClient.post('/platform/roles', data);
  },

  /**
   * 更新平台角色
   * @param id 角色ID
   * @param data 角色数据
   * @returns 更新后的角色
   */
  updatePlatformRole: async (id: string, data: Partial<Role>): Promise<Role> => {
    return await apiClient.put(`/platform/roles/${id}`, data);
  },

  /**
   * 删除平台角色
   * @param id 角色ID
   */
  deletePlatformRole: async (id: string): Promise<void> => {
    await apiClient.delete(`/platform/roles/${id}`);
  },

  /**
   * 获取租户角色列表
   * @param tenantId 租户ID
   * @param params 查询参数
   * @returns 角色列表响应
   */
  getTenantRoles: async (tenantId: string, params: RoleListParams): Promise<RoleListResponse> => {
    return await apiClient.get(`/tenants/${tenantId}/roles`, { params });
  },

  /**
   * 创建租户角色
   * @param tenantId 租户ID
   * @param data 角色数据
   * @returns 创建的角色
   */
  createTenantRole: async (tenantId: string, data: Partial<Role>): Promise<Role> => {
    return await apiClient.post(`/tenants/${tenantId}/roles`, data);
  },

  /**
   * 更新租户角色
   * @param tenantId 租户ID
   * @param id 角色ID
   * @param data 角色数据
   * @returns 更新后的角色
   */
  updateTenantRole: async (tenantId: string, id: string, data: Partial<Role>): Promise<Role> => {
    return await apiClient.put(`/tenants/${tenantId}/roles/${id}`, data);
  },

  /**
   * 删除租户角色
   * @param tenantId 租户ID
   * @param id 角色ID
   */
  deleteTenantRole: async (tenantId: string, id: string): Promise<void> => {
    await apiClient.delete(`/tenants/${tenantId}/roles/${id}`);
  },

  /**
   * 获取权限列表
   * @returns 权限数组
   */
  getPermissions: async (): Promise<Permission[]> => {
    return await apiClient.get('/permissions');
  },
};
