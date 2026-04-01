import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { SimpleForm as Form, SimpleFormItem as FormItem } from '@/components/ui/SimpleForm';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useMessage } from '@/components/ui/Message';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/Select';
import logo from '@/assets/images/logo.svg';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { authService } from '@/services/authService';

export const ForgotPassword: React.FC = () => {
  const [, setLocation] = useLocation();
  const message = useMessage();
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [codeSent, setCodeSent] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    emailUsername: '',
    emailDomain: '@qq.com',
  });

  /**
   * 更新邮箱用户名，并自动组合完整邮箱地址
   * @param value 邮箱用户名
   */
  const handleEmailUsernameChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      emailUsername: value,
      email: value + prev.emailDomain,
    }));
  };

  /**
   * 更新邮箱域名，并自动组合完整邮箱地址
   * @param value 邮箱域名
   */
  const handleEmailDomainChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      emailDomain: value,
      email: prev.emailUsername + value,
    }));
  };

  /**
   * 发送重置密码验证码
   */
  const handleSendCode = async () => {
    if (!formData.email) {
      message.error('请输入邮箱');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      message.error('请输入正确的邮箱格式');
      return;
    }

    setSendingCode(true);
    try {
      await authService.sendResetPasswordCode({
        email: formData.email,
      });
      message.success('验证码已发送，请查收邮件');
      setCodeSent(true);
      
      // 开始倒计时
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error: any) {
      message.error(error.message || '发送验证码失败');
      setCodeSent(false);
    } finally {
      setSendingCode(false);
    }
  };

  /**
   * 跳转到重置密码页面
   */
  const handleNextStep = () => {
    setLocation(`/reset-password?email=${encodeURIComponent(formData.email)}`);
  };

  return (
    <AuthLayout
      logo={<img src={logo} alt="Logo" className="h-12 w-12" />}
      title="忘记密码"
      subtitle="请输入您的邮箱地址，我们将发送验证码"
      footer={
        <span>
          <a 
            href="#" 
            className="text-orange-500 hover:text-orange-600 font-medium"
            onClick={(e) => {
              e.preventDefault();
              setLocation('/login');
            }}
          >
            <ArrowLeft className="w-4 h-4 inline mr-1" />
            返回登录
          </a>
        </span>
      }
    >
      <Card className="shadow-xl border-0 p-6">
        <Form onSubmit={(e) => e.preventDefault()}>
          <FormItem label="邮箱" required>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input 
                  placeholder="请输入用户名"
                  leftIcon={<Mail size={18} />}
                  value={formData.emailUsername}
                  onChange={(e) => handleEmailUsernameChange(e.target.value)}
                  disabled={codeSent}
                  autoFocus
                />
              </div>
              <div className="w-30">
                <Select 
                  value={formData.emailDomain}
                  onValueChange={handleEmailDomainChange}
                  disabled={codeSent}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择邮箱域名" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="@qq.com">@qq.com</SelectItem>
                    <SelectItem value="@163.com">@163.com</SelectItem>
                    <SelectItem value="@gmail.com">@gmail.com</SelectItem>
                    <SelectItem value="@outlook.com">@outlook.com</SelectItem>
                    <SelectItem value="@126.com">@126.com</SelectItem>
                    <SelectItem value="@yeah.net">@yeah.net</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button 
                type="button"
                variant="secondary"
                onClick={handleSendCode}
                loading={sendingCode}
                disabled={countdown > 0 || codeSent}
                className="whitespace-nowrap"
              >
                {countdown > 0 ? `${countdown}秒` : '获取验证码'}
              </Button>
            </div>
          </FormItem>

          <div className="flex gap-3 mt-4">
            <Button 
              type="button"
              variant="secondary"
              block
              onClick={() => setLocation('/login')}
            >
              取消
            </Button>
            <Button 
              type="button"
              block
              onClick={handleNextStep}
              disabled={!codeSent}
              loading={sendingCode}
            >
              下一步
              <Send className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </Form>
      </Card>
    </AuthLayout>
  );
};

export default ForgotPassword;
