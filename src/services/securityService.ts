import { apiClient } from '@/lib/api-client';

export interface SecurityConfig {
  id: string;
  key: string;
  value: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateConfigRequest {
  key: string;
  value: string;
  category: string;
}

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  from: string;
}

export interface WechatConfig {
  appId: string;
  appSecret: string;
}

export interface QQConfig {
  appId: string;
  appSecret: string;
}

export interface GitHubConfig {
  clientId: string;
  clientSecret: string;
}

export interface TestSmtpResponse {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * 安全设置相关API服务
 */
export const securityService = {
  /**
   * 获取所有配置
   */
  getAllConfigs: async (): Promise<SecurityConfig[]> => {
    return await apiClient.get('/security/configs');
  },

  /**
   * 按分类获取配置
   */
  getConfigsByCategory: async (category: string): Promise<SecurityConfig[]> => {
    return await apiClient.get(`/security/configs/category/${category}`);
  },

  /**
   * 获取单个配置
   */
  getConfig: async (key: string): Promise<SecurityConfig> => {
    return await apiClient.get(`/security/configs/${key}`);
  },

  /**
   * 更新配置
   */
  updateConfig: async (data: UpdateConfigRequest): Promise<SecurityConfig> => {
    return await apiClient.put('/security/configs', data);
  },

  /**
   * 批量更新配置
   */
  batchUpdateConfigs: async (configs: UpdateConfigRequest[]): Promise<void> => {
    await apiClient.post('/security/configs/batch', configs);
  },

  /**
   * 删除配置
   */
  deleteConfig: async (key: string): Promise<void> => {
    return await apiClient.delete(`/security/configs/${key}`);
  },

  /**
   * 获取SMTP配置
   */
  getSmtpConfig: async (): Promise<SmtpConfig> => {
    return await apiClient.get('/security/configs/smtp');
  },

  /**
   * 获取微信配置
   */
  getWechatConfig: async (): Promise<WechatConfig> => {
    return await apiClient.get('/security/configs/wechat');
  },

  /**
   * 保存SMTP配置
   */
  saveSmtpConfig: async (config: SmtpConfig): Promise<void> => {
    const configs = [
      { key: 'smtp.host', value: config.host, category: 'smtp' },
      { key: 'smtp.port', value: config.port.toString(), category: 'smtp' },
      { key: 'smtp.user', value: config.user, category: 'smtp' },
      { key: 'smtp.password', value: config.password, category: 'smtp' },
      { key: 'smtp.from', value: config.from, category: 'smtp' },
    ];

    try {
      await securityService.batchUpdateConfigs(configs);
    } catch (error) {
      console.warn('Batch update failed, falling back to individual updates:', error);
      for (const cfg of configs) {
        await securityService.updateConfig(cfg);
      }
    }
  },

  /**
   * 保存微信配置
   */
  saveWechatConfig: async (config: WechatConfig): Promise<void> => {
    const configs = [
      { key: 'wechat.appId', value: config.appId, category: 'wechat' },
      { key: 'wechat.appSecret', value: config.appSecret, category: 'wechat' },
    ];

    try {
      await securityService.batchUpdateConfigs(configs);
    } catch (error) {
      console.warn('Batch update failed, falling back to individual updates:', error);
      for (const cfg of configs) {
        await securityService.updateConfig(cfg);
      }
    }
  },

  /**
   * 获取QQ配置
   */
  getQQConfig: async (): Promise<QQConfig> => {
    return await apiClient.get('/security/configs/qq');
  },

  /**
   * 保存QQ配置
   */
  saveQQConfig: async (config: QQConfig): Promise<void> => {
    const configs = [
      { key: 'qq.appId', value: config.appId, category: 'qq' },
      { key: 'qq.appSecret', value: config.appSecret, category: 'qq' },
    ];

    try {
      await securityService.batchUpdateConfigs(configs);
    } catch (error) {
      console.warn('Batch update failed, falling back to individual updates:', error);
      for (const cfg of configs) {
        await securityService.updateConfig(cfg);
      }
    }
  },

  /**
   * 获取GitHub配置
   */
  getGitHubConfig: async (): Promise<GitHubConfig> => {
    return await apiClient.get('/security/configs/github');
  },

  /**
   * 保存GitHub配置
   */
  saveGitHubConfig: async (config: GitHubConfig): Promise<void> => {
    const configs = [
      { key: 'github.clientId', value: config.clientId, category: 'github' },
      { key: 'github.clientSecret', value: config.clientSecret, category: 'github' },
    ];

    try {
      await securityService.batchUpdateConfigs(configs);
    } catch (error) {
      console.warn('Batch update failed, falling back to individual updates:', error);
      for (const cfg of configs) {
        await securityService.updateConfig(cfg);
      }
    }
  },

  /**
   * 测试 SMTP 连接
   */
  testSmtpConnection: async (testEmail?: string): Promise<TestSmtpResponse> => {
    return await apiClient.post('/security/smtp/test', { testEmail });
  },
};
