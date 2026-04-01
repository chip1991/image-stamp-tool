import { apiClient } from '@/lib/api-client';

export interface ModelConfig {
  id: string;
  apiUrl: string;
  apiKey?: string;
  modelId: string;
  modelName: string;
  createdAt: string;
  updatedAt: string;
}

export interface TestConnectionResponse {
  success: boolean;
  message: string;
}

export interface TestAgentRequest {
  input: string;
}

export interface TestAgentResponse {
  success: boolean;
  message?: string;
  output?: string;
}

export interface CreateModelConfigRequest {
  apiUrl: string;
  apiKey: string;
  modelId: string;
  modelName: string;
}

export interface UpdateModelConfigRequest {
  apiUrl?: string;
  apiKey?: string;
  modelId?: string;
  modelName?: string;
}

export interface AgentConfig {
  id: string;
  name: string;
  description: string;
  modelConfigId: string;
  modelConfigName: string;
  systemPrompt: string;
  enabled: boolean;
  advancedParams?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgentConfigRequest {
  name: string;
  description: string;
  modelConfigId: string;
  systemPrompt: string;
  enabled: boolean;
  advancedParams?: Record<string, any>;
}

export interface UpdateAgentConfigRequest {
  name?: string;
  description?: string;
  modelConfigId?: string;
  systemPrompt?: string;
  enabled?: boolean;
  advancedParams?: Record<string, any>;
}

/**
 * 模型配置相关API服务
 */
export const modelConfigService = {
  /**
   * 获取所有模型配置
   */
  getAllModelConfigs: async (): Promise<ModelConfig[]> => {
    return await apiClient.get('/model-configs');
  },

  /**
   * 获取单个模型配置
   */
  getModelConfig: async (id: string): Promise<ModelConfig> => {
    return await apiClient.get(`/model-configs/${id}`);
  },

  /**
   * 创建模型配置
   */
  createModelConfig: async (data: CreateModelConfigRequest): Promise<ModelConfig> => {
    return await apiClient.post('/model-configs', data);
  },

  /**
   * 更新模型配置
   */
  updateModelConfig: async (id: string, data: UpdateModelConfigRequest): Promise<ModelConfig> => {
    return await apiClient.put(`/model-configs/${id}`, data);
  },

  /**
   * 删除模型配置
   */
  deleteModelConfig: async (id: string): Promise<void> => {
    return await apiClient.delete(`/model-configs/${id}`);
  },

  /**
   * 测试模型连接
   */
  testModelConnection: async (id: string): Promise<TestConnectionResponse> => {
    return await apiClient.post(`/model-configs/${id}/test-connection`);
  },

  /**
   * 获取所有智能体配置
   */
  getAllAgentConfigs: async (): Promise<AgentConfig[]> => {
    return await apiClient.get('/agent-configs');
  },

  /**
   * 获取单个智能体配置
   */
  getAgentConfig: async (id: string): Promise<AgentConfig> => {
    return await apiClient.get(`/agent-configs/${id}`);
  },

  /**
   * 创建智能体配置
   */
  createAgentConfig: async (data: CreateAgentConfigRequest): Promise<AgentConfig> => {
    return await apiClient.post('/agent-configs', data);
  },

  /**
   * 更新智能体配置
   */
  updateAgentConfig: async (id: string, data: UpdateAgentConfigRequest): Promise<AgentConfig> => {
    return await apiClient.put(`/agent-configs/${id}`, data);
  },

  /**
   * 删除智能体配置
   */
  deleteAgentConfig: async (id: string): Promise<void> => {
    return await apiClient.delete(`/agent-configs/${id}`);
  },

  /**
   * 测试智能体
   */
  testAgent: async (id: string, data: TestAgentRequest): Promise<TestAgentResponse> => {
    return await apiClient.post(`/agent-configs/${id}/test`, data);
  },
};
