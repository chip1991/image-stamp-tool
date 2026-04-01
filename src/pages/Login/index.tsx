import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'wouter';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { SimpleForm as Form, SimpleFormItem as FormItem } from '@/components/ui/SimpleForm';
import { Input } from '@/components/ui/Input';
import { InputPassword } from '@/components/ui/InputPassword';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Card } from '@/components/ui/Card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { useMessage } from '@/components/ui/Message';
import logo from '@/assets/images/logo.svg';
import { User, Lock, QrCode, Smile, Github } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/authService';
import { motion, AnimatePresence } from 'framer-motion';
import { useQrLogin } from '@/hooks/useQrLogin';
import { QrLoginCard } from '@/components/business/auth';

export const Login: React.FC = () => {
  console.log('[Debug] Login rendering');
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const message = useMessage();
  const { login, setAuthUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('password');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false
  });

  /**
   * 处理密码登录
   */
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      message.error(t('login.form.username.required'));
      return;
    }

    setLoading(true);
    
    try {
      await login(formData.email, formData.password);
      message.success(t('login.message.success'));
      setLocation('/resumes');
    } catch (error) {
      message.error(t('login.message.failed', { error: error instanceof Error ? error.message : '未知错误' }));
    } finally {
      setLoading(false);
    }
  };

  /**
   * 处理微信登录成功
   */
  const handleWechatLoginSuccess = async (state: string) => {
    try {
      const response = await authService.wechatLogin({ code: 'mock_code', state });
      setAuthUser(response);
      message.success(response.isNewUser ? '注册成功，已自动登录' : '登录成功');
      setLocation('/dashboard');
    } catch (error) {
      message.error('登录失败');
    }
  };

  /**
   * 处理QQ登录成功
   */
  const handleQQLoginSuccess = async (state: string) => {
    try {
      const response = await authService.qqLogin({ code: 'mock_code', state });
      setAuthUser(response);
      message.success(response.isNewUser ? '注册成功，已自动登录' : '登录成功');
      setLocation('/dashboard');
    } catch (error) {
      message.error('登录失败');
    }
  };

  /**
   * 微信登录Hook
   */
  const wechatQrLogin = useQrLogin({
    fetchQrCode: authService.getWechatQrCode,
    pollStatus: authService.pollWechatStatus,
    handleLoginSuccess: handleWechatLoginSuccess,
    errorMessage: '获取二维码失败'
  });

  /**
   * QQ登录Hook
   */
  const qqQrLogin = useQrLogin({
    fetchQrCode: authService.getQQQrCode,
    pollStatus: authService.pollQQStatus,
    handleLoginSuccess: handleQQLoginSuccess,
    errorMessage: '获取二维码失败'
  });

  /**
   * 处理GitHub登录 - 弹窗模式
   */
  const handleGithubLogin = async () => {
    try {
      const { redirectUrl } = await authService.getGithubRedirectUrl();
      
      const width = 600;
      const height = 800;
      const left = window.screenLeft + (window.outerWidth - width) / 2;
      const top = window.screenTop + (window.outerHeight - height) / 2;
      
      const popupWindow = window.open(
        redirectUrl,
        'github-oauth',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );
      
      if (!popupWindow) {
        message.error('弹窗被浏览器阻止，请允许弹出窗口后重试');
        return;
      }
      
      return new Promise<void>((resolve, reject) => {
        const popupCheckInterval = setInterval(() => {
          if (popupWindow.closed) {
            clearInterval(popupCheckInterval);
            reject(new Error('用户取消了登录'));
          }
        }, 500);
        
        const handleMessage = async (event: MessageEvent) => {
          const origin = event.origin || (event as any).originalEvent?.origin;
          if (origin !== window.location.origin) {
            return;
          }
          
          const { type, code, state, error } = event.data;
          
          if (type === 'github-auth-callback') {
            clearInterval(popupCheckInterval);
            window.removeEventListener('message', handleMessage);
            popupWindow.close();
            
            if (error) {
              reject(new Error(error));
              return;
            }
            
            try {
              const response = await authService.githubLogin({ code, state });
              setAuthUser(response);
              message.success(response.isNewUser ? '注册成功，已自动登录' : '登录成功');
              setLocation('/dashboard');
              resolve();
            } catch (loginError) {
              reject(loginError);
            }
          }
        };
        
        window.addEventListener('message', handleMessage);
      });
      
    } catch (error) {
      if (error instanceof Error && error.message !== '用户取消了登录') {
        message.error('GitHub登录失败');
      }
    }
  };

  /**
   * Tab切换时获取对应二维码
   */
  useEffect(() => {
    if (activeTab === 'wechat' && !wechatQrLogin.qrCodeData) {
      wechatQrLogin.fetchQrCode();
    } else if (activeTab === 'qq' && !qqQrLogin.qrCodeData) {
      qqQrLogin.fetchQrCode();
    }
  }, [activeTab]);

  /**
   * 渲染密码登录表单
   */
  const renderPasswordLogin = () => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      <Form onSubmit={handlePasswordSubmit}>
        <FormItem label={t('login.form.username.label')} required>
          <Input 
            placeholder={t('login.form.username.placeholder')} 
            leftIcon={<User size={18} />}
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            autoFocus
          />
        </FormItem>
        
        <FormItem label={t('login.form.password.label')} required>
          <InputPassword 
            placeholder={t('login.form.password.placeholder')}
            leftIcon={<Lock size={18} />}
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
          />
        </FormItem>

        <div className="flex items-center justify-between mb-4">
          <Checkbox 
            label={t('login.form.remember')} 
            checked={formData.remember}
            onChange={(checked) => setFormData({...formData, remember: checked === true})}
          />
          <a href="#" className="text-sm text-primary hover:text-primary/90 font-medium transition-colors" onClick={(e) => {
            e.preventDefault();
            setLocation('/forgot-password');
          }}>
            {t('login.form.forgotPassword')}
          </a>
        </div>

        <Button type="submit" block loading={loading} size="lg" className="w-full py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl">
          {t('login.form.submit')}
        </Button>
      </Form>
    </motion.div>
  );

  return (
    <AuthLayout
      logo={<img src={logo} alt="Logo" className="h-12 w-12" />}
      title={t('login.title')}
      subtitle={
        <div>
          <p>{t('login.subtitle')}</p>
          <p>账号：admin@example.com 或 admin@platform.com</p>
          <p>密码：admin123</p>
        </div>
      }
      footer={
        <span>
          {t('login.form.noAccount')}{' '}
          <a 
            href="#" 
            className="text-primary hover:text-primary/90 font-medium transition-colors" 
            onClick={(e) => {
              e.preventDefault();
              setLocation('/register');
            }}
          >
            {t('login.form.register')}
          </a>
        </span>
      }
    >
      <Card className="shadow-2xl border-0 p-8 bg-white/80 backdrop-blur-sm">
        <Tabs value={activeTab} onValueChange={setActiveTab} defaultValue="password">
          <TabsList className="w-full mb-8 p-1.5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl">
            <TabsTrigger value="password" className="flex-1 py-2.5 px-4 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-primary transition-all duration-300">
              <Lock className="w-4 h-4 mr-2" />
              密码登录
            </TabsTrigger>
            <TabsTrigger value="wechat" className="flex-1 py-2.5 px-4 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-green-600 transition-all duration-300">
              <QrCode className="w-4 h-4 mr-2" />
              微信登录
            </TabsTrigger>
            <TabsTrigger value="qq" className="flex-1 py-2.5 px-4 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-blue-600 transition-all duration-300">
              <Smile className="w-4 h-4 mr-2" />
              QQ登录
            </TabsTrigger>
          </TabsList>
          
          <div className="min-h-[280px]">
            <AnimatePresence mode="wait">
              {activeTab === 'password' && (
                <TabsContent key="password" value="password" className="mt-0">
                  {renderPasswordLogin()}
                </TabsContent>
              )}
              {activeTab === 'wechat' && (
                <TabsContent key="wechat" value="wechat" className="mt-0">
                  <QrLoginCard
                    qrCodeData={wechatQrLogin.qrCodeData}
                    qrStatus={wechatQrLogin.qrStatus}
                    qrLoading={wechatQrLogin.qrLoading}
                    refreshQrCode={wechatQrLogin.refreshQrCode}
                    theme="green"
                    promptText={{
                      pending: '请使用微信扫描二维码登录',
                      scanned: '扫描成功，请在手机上确认',
                      confirmed: '登录成功',
                      expired: '二维码已过期，请刷新'
                    }}
                  />
                </TabsContent>
              )}
              {activeTab === 'qq' && (
                <TabsContent key="qq" value="qq" className="mt-0">
                  <QrLoginCard
                    qrCodeData={qqQrLogin.qrCodeData}
                    qrStatus={qqQrLogin.qrStatus}
                    qrLoading={qqQrLogin.qrLoading}
                    refreshQrCode={qqQrLogin.refreshQrCode}
                    theme="blue"
                    promptText={{
                      pending: '请使用QQ扫描二维码登录',
                      scanned: '扫描成功，请在手机上确认',
                      confirmed: '登录成功',
                      expired: '二维码已过期，请刷新'
                    }}
                  />
                </TabsContent>
              )}
            </AnimatePresence>
          </div>
        </Tabs>

        <div className="relative flex items-center justify-center my-4">
          <div className="absolute w-full h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
          <div className="relative px-6 bg-white text-sm text-gray-500 font-medium">
            其他登录方式
          </div>
        </div>

        <Button 
          type="button"
          variant="secondary" 
          block 
          onClick={handleGithubLogin}
          className="flex items-center justify-center py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl transition-all duration-300"
        >
          <Github className="w-5 h-5 mr-2" />
          GitHub 登录
        </Button>
      </Card>
    </AuthLayout>
  );
};
