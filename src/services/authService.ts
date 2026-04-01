import { apiClient } from '@/lib/api-client';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: any;
}

export interface RegisterWithCodeRequest {
  email: string;
  password: string;
  name: string;
  code: string;
}

export interface SendVerificationCodeRequest {
  email: string;
  type: 'register' | 'login' | 'reset-password';
}

export interface WechatQrCodeResponse {
  qrCodeUrl: string;
  state: string;
  expiresIn: number;
}

export interface WechatPollResponse {
  status: 'pending' | 'scanned' | 'confirmed' | 'expired';
  token?: string;
}

export interface QQQrCodeResponse {
  qrCodeUrl: string;
  state: string;
  expiresIn: number;
}

export interface QQPollResponse {
  status: 'pending' | 'scanned' | 'confirmed' | 'expired';
  token?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

/**
 * 认证相关API服务
 */
export const authService = {
  /**
   * 用户登录
   */
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    return await apiClient.post('/auth/login', data);
  },

  /**
   * 使用邮箱验证码注册
   */
  registerWithCode: async (data: RegisterWithCodeRequest): Promise<LoginResponse> => {
    return await apiClient.post('/auth/register-with-code', data);
  },

  /**
   * 发送邮箱验证码
   */
  sendVerificationCode: async (data: SendVerificationCodeRequest): Promise<{ success: boolean; message: string }> => {
    return await apiClient.post('/verification-code/send', data);
  },

  /**
   * 验证邮箱验证码
   */
  verifyVerificationCode: async (data: { email: string; code: string; type: string }): Promise<{ valid: boolean }> => {
    return await apiClient.post('/verification-code/verify', data);
  },

  /**
   * 获取微信登录二维码
   */
  getWechatQrCode: async (): Promise<WechatQrCodeResponse> => {
    return await apiClient.get('/auth/wechat/qrcode');
  },

  /**
   * 微信扫码登录
   */
  wechatLogin: async (data: { code: string; state?: string }): Promise<LoginResponse & { isNewUser: boolean }> => {
    return await apiClient.post('/auth/wechat/login', data);
  },

  /**
   * 轮询微信扫码状态
   */
  pollWechatStatus: async (state: string): Promise<WechatPollResponse> => {
    return await apiClient.get('/auth/wechat/poll', { params: { state } });
  },

  /**
   * 获取QQ登录二维码
   */
  getQQQrCode: async (): Promise<QQQrCodeResponse> => {
    return await apiClient.get('/auth/qq/qrcode');
  },

  /**
   * QQ扫码登录
   */
  qqLogin: async (data: { code: string; state?: string }): Promise<LoginResponse & { isNewUser: boolean }> => {
    return await apiClient.post('/auth/qq/login', data);
  },

  /**
   * 轮询QQ扫码状态
   */
  pollQQStatus: async (state: string): Promise<QQPollResponse> => {
    return await apiClient.get('/auth/qq/poll', { params: { state } });
  },

  /**
   * 获取GitHub授权URL
   */
  getGithubRedirectUrl: async (): Promise<{ redirectUrl: string }> => {
    return await apiClient.get('/auth/github/redirect-url');
  },

  /**
   * GitHub登录 - 使用code和state完成登录
   */
  githubLogin: async (data: { code: string; state?: string }): Promise<LoginResponse & { isNewUser: boolean }> => {
    return await apiClient.post('/auth/github/login', data);
  },

  /**
   * 获取当前用户信息
   */
  getProfile: async (): Promise<any> => {
    return await apiClient.get('/auth/profile');
  },

  /**
   * 发送重置密码验证码
   */
  sendResetPasswordCode: async (data: ForgotPasswordRequest): Promise<{ success: boolean; message: string }> => {
    return await apiClient.post('/auth/forgot-password', data);
  },

  /**
   * 重置密码
   */
  resetPassword: async (data: ResetPasswordRequest): Promise<{ success: boolean; message: string }> => {
    return await apiClient.post('/auth/reset-password', data);
  },
};
