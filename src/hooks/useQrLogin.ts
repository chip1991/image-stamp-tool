import { useState, useRef, useEffect } from 'react';
import { useMessage } from '@/components/ui/Message';

/**
 * 二维码登录状态类型
 */
export type QrStatus = 'pending' | 'scanned' | 'confirmed' | 'expired';

/**
 * 二维码数据类型
 */
export interface QrCodeData {
  qrCodeUrl: string;
  state: string;
  expiresIn: number;
}

/**
 * useQrLogin Hook参数类型
 */
export interface UseQrLoginOptions {
  /** 获取二维码的服务方法 */
  fetchQrCode: () => Promise<QrCodeData>;
  /** 轮询状态的服务方法 */
  pollStatus: (state: string) => Promise<{ status: QrStatus }>;
  /** 登录成功的处理方法 */
  handleLoginSuccess: (state: string) => Promise<void>;
  /** 二维码加载失败的提示信息 */
  errorMessage?: string;
}

/**
 * useQrLogin Hook返回类型
 */
export interface UseQrLoginReturn {
  /** 二维码数据 */
  qrCodeData: QrCodeData | null;
  /** 二维码状态 */
  qrStatus: QrStatus;
  /** 是否正在加载二维码 */
  qrLoading: boolean;
  /** 获取二维码 */
  fetchQrCode: () => Promise<void>;
  /** 刷新二维码 */
  refreshQrCode: () => Promise<void>;
}

/**
 * 通用二维码登录Hook
 * 处理微信、QQ等二维码登录的通用逻辑
 */
export const useQrLogin = ({
  fetchQrCode: fetchQrCodeService,
  pollStatus: pollStatusService,
  handleLoginSuccess,
  errorMessage = '获取二维码失败'
}: UseQrLoginOptions): UseQrLoginReturn => {
  const message = useMessage();
  const [qrCodeData, setQrCodeData] = useState<QrCodeData | null>(null);
  const [qrStatus, setQrStatus] = useState<QrStatus>('pending');
  const [qrLoading, setQrLoading] = useState(false);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * 开始轮询扫码状态
   */
  const startPolling = (state: string) => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
    }

    pollTimerRef.current = setInterval(async () => {
      try {
        const result = await pollStatusService(state);
        setQrStatus(result.status);

        if (result.status === 'confirmed') {
          stopPolling();
          await handleLoginSuccess(state);
        } else if (result.status === 'expired') {
          stopPolling();
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 2000);
  };

  /**
   * 停止轮询
   */
  const stopPolling = () => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  /**
   * 获取二维码
   */
  const fetchQrCode = async () => {
    setQrLoading(true);
    try {
      const data = await fetchQrCodeService();
      setQrCodeData(data);
      setQrStatus('pending');
      startPolling(data.state);
    } catch (error) {
      message.error(errorMessage);
    } finally {
      setQrLoading(false);
    }
  };

  /**
   * 刷新二维码
   */
  const refreshQrCode = async () => {
    stopPolling();
    await fetchQrCode();
  };

  /**
   * 组件卸载时清理轮询
   */
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, []);

  return {
    qrCodeData,
    qrStatus,
    qrLoading,
    fetchQrCode,
    refreshQrCode
  };
};
