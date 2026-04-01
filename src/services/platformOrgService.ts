import { apiClient } from '@/lib/api-client';

import { mockPlatformDepartments } from '@/mocks/platformOrgData';

// Simulate backend storage for fallback
let departments = [...mockPlatformDepartments];

export const platformOrgService = {
  /**
   * 获取平台组织架构部门列表
   * @returns 部门列表
   */
  getDepartments: async (): Promise<any[]> => {
    try {
      return await apiClient.get('/platform/departments');
    } catch (error) {
      console.log('Falling back to mock data for platform departments');
      await new Promise(resolve => setTimeout(resolve, 300));
      return [...departments];
    }
  },

  /**
   * 创建平台组织架构部门
   * @param data 部门数据
   * @returns 创建后的部门
   */
  createDepartment: async (data: Partial<any>): Promise<any> => {
    try {
      return await apiClient.post('/platform/departments', data);
    } catch (error) {
      console.log('Falling back to mock data for creating platform department');
      await new Promise(resolve => setTimeout(resolve, 300));
      const newDept: any = {
        id: `pd-${Date.now()}`,
        parentId: data.parentId || null,
        name: data.name!,
        code: data.code,
        order: data.order || 0,
        leaderId: data.leaderId,
        description: data.description,
        createdAt: new Date().toISOString(),
        ...data,
      };
      
      departments.push(newDept);
      return newDept;
    }
  },

  /**
   * 更新平台组织架构部门
   * @param id 部门ID
   * @param data 需要更新的部门数据
   * @returns 更新后的部门
   */
  updateDepartment: async (id: string, data: Partial<any>): Promise<any> => {
    try {
      return await apiClient.put(`/platform/departments/${id}`, data);
    } catch (error) {
      console.log('Falling back to mock data for updating platform department');
      await new Promise(resolve => setTimeout(resolve, 300));
      const index = departments.findIndex(d => d.id === id);
      if (index === -1) throw new Error('Department not found');
      
      departments[index] = { ...departments[index], ...data };
      return departments[index];
    }
  },

  /**
   * 删除平台组织架构部门
   * @param id 部门ID
   */
  deleteDepartment: async (id: string): Promise<void> => {
    try {
      return await apiClient.delete(`/platform/departments/${id}`);
    } catch (error) {
      console.log('Falling back to mock data for deleting platform department');
      await new Promise(resolve => setTimeout(resolve, 300));
      const hasChildren = departments.some(d => d.parentId === id);
      if (hasChildren) {
        throw new Error('Cannot delete department with children');
      }
      departments = departments.filter(d => d.id !== id);
    }
  }
};
