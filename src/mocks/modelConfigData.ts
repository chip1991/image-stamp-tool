export interface ModelConfig {
  id: string;
  apiUrl: string;
  apiKey: string;
  modelId: string;
  modelName: string;
  createdAt: string;
  updatedAt: string;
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

export const mockModelConfig: ModelConfig = {
  id: '1',
  apiUrl: 'https://integrate.api.nvidia.com/v1',
  apiKey: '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',
  modelId: 'qwen/qwen3.5-397b-a17b',
  modelName: 'qwen/qwen3.5-397b-a17b',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

export const mockAgentConfigs: AgentConfig[] = [
  {
    id: '1',
    name: '客服助手',
    description: '用于处理客户咨询和常见问题的智能客服',
    modelConfigId: '1',
    modelConfigName: 'qwen/qwen3.5-397b-a17b',
    systemPrompt: '你是一个友好的客服助手，请用简洁专业的语言回答用户的问题。',
    enabled: true,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: '2',
    name: '文档翻译',
    description: '专业的文档翻译智能体，支持多语言互译',
    modelConfigId: '1',
    modelConfigName: 'qwen/qwen3.5-397b-a17b',
    systemPrompt: '你是一个专业的翻译助手，请将用户输入的内容准确翻译为目标语言。',
    enabled: false,
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
  },
  {
    id: '3',
    name: '代码助手',
    description: '帮助解决编程问题，提供代码审查和优化建议',
    modelConfigId: '1',
    modelConfigName: 'qwen/qwen3.5-397b-a17b',
    systemPrompt: '你是一个专业的代码助手，擅长各种编程语言和开发工具的使用。',
    enabled: true,
    advancedParams: {
      temperature: 0.7,
      maxTokens: 2000
    },
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z',
  },
];
