import { apiClient } from '@/lib/api-client';
import { User, UserListParams, UserListResponse, UserStatus } from '@/types/user';
import { PlatformUser } from '@/mocks/platformUserData';

export const userService = {
  /**
   * 获取用户列表
   * @param params 查询参数，包含分页、搜索等
   * @returns 用户列表响应，包含数据和总数
   */
  getUsers: async (params: UserListParams): Promise<UserListResponse> => {
    return await apiClient.get('/users', { params });
  },

  /**
   * 获取平台用户列表
   * @param params 查询参数，包含分页、搜索等
   * @returns 平台用户列表响应
   */
  getPlatformUsers: async (params: UserListParams & { userType?: 'platform' | 'tenant' }): Promise<{ data: PlatformUser[], total: number, success: boolean }> => {
    return await apiClient.get('/platform/users', { params });
  },

  /**
   * 获取单个用户详情
   * @param id 用户ID
   * @returns 用户详情
   */
  getUser: async (id: string): Promise<User> => {
    return await apiClient.get(`/users/${id}`);
  },

  /**
   * 创建新用户
   * @param data 用户数据
   * @returns 创建后的用户
   */
  createUser: async (data: Partial<User>): Promise<User> => {
    return await apiClient.post('/users', data);
  },

  /**
   * 创建平台用户
   * @param data 平台用户数据
   * @returns 创建后的平台用户
   */
  createPlatformUser: async (data: Partial<PlatformUser>): Promise<PlatformUser> => {
    return await apiClient.post('/platform/users', data);
  },

  /**
   * 更新用户信息
   * @param id 用户ID
   * @param data 需要更新的用户数据
   * @returns 更新后的用户
   */
  updateUser: async (id: string, data: Partial<User>): Promise<User> => {
    return await apiClient.put(`/users/${id}`, data);
  },

  /**
   * 更新平台用户信息
   * @param id 用户ID
   * @param data 需要更新的平台用户数据
   * @returns 更新后的平台用户
   */
  updatePlatformUser: async (id: string, data: Partial<PlatformUser>): Promise<PlatformUser> => {
    return await apiClient.put(`/platform/users/${id}`, data);
  },

  /**
   * 删除用户
   * @param id 用户ID
   */
  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },

  /**
   * 删除平台用户
   * @param id 用户ID
   */
  deletePlatformUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/platform/users/${id}`);
  },

  /**
   * 切换用户状态
   * @param id 用户ID
   * @param status 新的状态
   * @returns 更新后的用户
   */
  toggleUserStatus: async (id: string, status: UserStatus): Promise<User> => {
    return await apiClient.patch(`/users/${id}/status`, { status });
  },

  /**
   * 为用户分配角色
   * @param userId 用户ID
   * @param roleIds 角色ID列表
   * @returns 更新后的用户
   */
  assignRoles: async (userId: string, roleIds: string[]): Promise<User> => {
    return await apiClient.patch(`/users/${userId}/roles`, { roleIds });
  }
};
