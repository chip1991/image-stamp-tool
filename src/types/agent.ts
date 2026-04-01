export interface Agent {
  id: string;
  name: string;
  description?: string;
  modelConfigId: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgentRequest {
  name: string;
  description?: string;
  modelConfigId: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  isEnabled: boolean;
}

export interface UpdateAgentRequest {
  name?: string;
  description?: string;
  modelConfigId?: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  isEnabled?: boolean;
}
