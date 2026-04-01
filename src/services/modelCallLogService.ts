import { apiClient } from '@/lib/api-client';

interface ModelCallLog {
  id: string;
  agentName: string;
  input: string;
  output: string;
  timestamp: string;
  modelName: string;
}

interface ModelCallLogFilters {
  agentName: string;
  modelName: string;
  startDate: Date | null;
  endDate: Date | null;
}

interface ModelCallLogResponse {
  data: ModelCallLog[];
  total: number;
}

/**
 * 获取大模型调用记录
 * @param filters 过滤条件
 * @param sortField 排序字段
 * @param sortOrder 排序顺序
 * @returns 调用记录列表
 */
export const getModelCallLogs = async (
  filters: ModelCallLogFilters,
  sortField: string,
  sortOrder: 'ascend' | 'descend'
): Promise<ModelCallLogResponse> => {
  try {
    const response = await apiClient.get<ModelCallLogResponse>('/model-call-logs', {
      params: {
        agentName: filters.agentName,
        modelName: filters.modelName,
        startDate: filters.startDate?.toISOString(),
        endDate: filters.endDate?.toISOString(),
        sortField,
        sortOrder,
      },
    });
    return response as unknown as ModelCallLogResponse;
  } catch (error) {
    console.error('Error fetching model call logs:', error);
    return {
      data: [],
      total: 0,
    };
  }
};

/**
 * 获取调用记录详情
 * @param id 记录ID
 * @returns 调用记录详情
 */
export const getModelCallLogById = async (id: string): Promise<ModelCallLog> => {
  try {
    const response = await apiClient.get<ModelCallLog>(`/model-call-logs/${id}`);
    return response as unknown as ModelCallLog;
  } catch (error) {
    console.error(`Error fetching model call log ${id}:`, error);
    throw error;
  }
};