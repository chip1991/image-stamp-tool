import { apiClient } from '@/lib/api-client';
import type { Agent, CreateAgentRequest, UpdateAgentRequest } from '@/types/agent';

export interface TestAgentResponse {
  success: boolean;
  message: string;
}

/**
 * 智能体相关API服务
 */
export const agentService = {
  /**
   * 获取所有智能体
   */
  getAllAgents: async (): Promise<Agent[]> => {
    return await apiClient.get('/agents');
  },

  /**
   * 获取单个智能体
   */
  getAgent: async (id: string): Promise<Agent> => {
    return await apiClient.get(`/agents/${id}`);
  },

  /**
   * 创建智能体
   */
  createAgent: async (data: CreateAgentRequest): Promise<Agent> => {
    return await apiClient.post('/agents', data);
  },

  /**
   * 更新智能体
   */
  updateAgent: async (id: string, data: UpdateAgentRequest): Promise<Agent> => {
    return await apiClient.put(`/agents/${id}`, data);
  },

  /**
   * 删除智能体
   */
  deleteAgent: async (id: string): Promise<void> => {
    return await apiClient.delete(`/agents/${id}`);
  },

  /**
   * 测试智能体
   */
  testAgent: async (id: string): Promise<TestAgentResponse> => {
    return await apiClient.post(`/agents/${id}/test`);
  },
};
