import React from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { QrStatus, QrCodeData } from '@/hooks/useQrLogin';

export interface QrLoginCardProps {
  qrCodeData: QrCodeData | null;
  qrStatus: QrStatus;
  qrLoading: boolean;
  refreshQrCode: () => void;
  theme: 'green' | 'blue';
  promptText: {
    pending: string;
    scanned: string;
    confirmed: string;
    expired: string;
  };
}

export const QrLoginCard: React.FC<QrLoginCardProps> = ({
  qrCodeData,
  qrStatus,
  qrLoading,
  refreshQrCode,
  theme,
  promptText
}) => {
  const getThemeColors = () => {
    switch (theme) {
      case 'green':
        return {
          bgGradient: 'from-green-50 to-green-100',
          borderDashed: 'border-green-200',
          iconColor: 'text-green-500',
          textColor: 'text-green-600',
          glowGradient: 'from-green-400 to-green-600',
          statusBg: 'from-green-500/90 to-green-700/90',
          dotColor: 'bg-green-500',
          refreshBtnColor: 'text-green-600 hover:text-green-700 hover:bg-green-50'
        };
      case 'blue':
        return {
          bgGradient: 'from-blue-50 to-blue-100',
          borderDashed: 'border-blue-200',
          iconColor: 'text-blue-500',
          textColor: 'text-blue-600',
          glowGradient: 'from-blue-400 to-blue-600',
          statusBg: 'from-blue-500/90 to-blue-700/90',
          dotColor: 'bg-blue-500',
          refreshBtnColor: 'text-blue-600 hover:text-blue-700 hover:bg-blue-50'
        };
    }
  };

  const colors = getThemeColors();

  const renderLoading = () => {
    const bgClass = 'w-56 h-56 flex items-center justify-center bg-gradient-to-br ' + colors.bgGradient + ' rounded-2xl border-2 border-dashed ' + colors.borderDashed;
    const iconClass = 'w-10 h-10 animate-spin ' + colors.iconColor + ' mx-auto';
    const textClass = 'mt-2 text-sm ' + colors.textColor;
    
    return (
      <div className={bgClass}>
        <div className="text-center">
          <RefreshCw className={iconClass} />
          <p className={textClass}>加载中...</p>
        </div>
      </div>
    );
  };

  const renderQrCode = () => {
    const glowClass = 'absolute -inset-1 bg-gradient-to-r ' + colors.glowGradient + ' rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-1000';
    const statusClass = 'absolute inset-0 bg-gradient-to-br ' + colors.statusBg + ' rounded-2xl flex items-center justify-center backdrop-blur-sm';
    
    return (
      <div className="relative group">
        <div className={glowClass}></div>
        <div className="relative bg-white p-4 rounded-2xl shadow-lg">
          <img 
            src={qrCodeData!.qrCodeUrl} 
            alt="扫码登录" 
            className="w-52 h-52 rounded-xl"
          />
        </div>
        {qrStatus === 'scanned' && (
          <div className={statusClass}>
            <div className="text-white text-center">
              <CheckCircle2 className="w-16 h-16 mx-auto mb-3 text-white animate-pulse" />
              <p className="text-lg font-semibold">扫描成功</p>
              <p className="text-sm opacity-90 mt-1">请在手机上确认</p>
            </div>
          </div>
        )}
        {qrStatus === 'expired' && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-500/90 to-gray-700/90 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <div className="text-white text-center">
              <Button onClick={refreshQrCode} variant="secondary" size="lg" className="bg-white text-gray-800 hover:bg-gray-100">
                <RefreshCw className="w-5 h-5 mr-2" />
                刷新二维码
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const dotClass = 'w-2 h-2 rounded-full ' + colors.dotColor + ' mr-2 animate-pulse';
  const refreshBtnClass = 'mt-4 ' + colors.refreshBtnColor;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col items-center"
    >
      {qrLoading ? renderLoading() : qrCodeData ? renderQrCode() : null}

      <div className="mt-6 text-center">
        <div className="flex items-center justify-center mb-2">
          <div className={dotClass}></div>
          <p className="text-sm font-medium text-gray-700">
            {qrStatus === 'pending' && promptText.pending}
            {qrStatus === 'scanned' && promptText.scanned}
            {qrStatus === 'confirmed' && promptText.confirmed}
            {qrStatus === 'expired' && promptText.expired}
          </p>
        </div>
      </div>

      {qrCodeData && qrStatus !== 'expired' && (
        <Button 
          variant="ghost" 
          size="sm" 
          className={refreshBtnClass}
          onClick={refreshQrCode}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          刷新二维码
        </Button>
      )}
    </motion.div>
  );
};
