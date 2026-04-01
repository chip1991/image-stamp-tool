import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { SimpleForm as Form, SimpleFormItem as FormItem } from '@/components/ui/SimpleForm';
import { Input } from '@/components/ui/Input';
import { InputPassword } from '@/components/ui/InputPassword';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useMessage } from '@/components/ui/Message';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/Select';
import logo from '@/assets/images/logo.svg';
import { User, Mail, Lock, Key } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/authService';

export const Register: React.FC = () => {
  const [, setLocation] = useLocation();
  const message = useMessage();
  const { setAuthUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    emailUsername: '',
    emailDomain: '@qq.com',
    name: '',
    password: '',
    confirmPassword: '',
    code: '',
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
   * 发送邮箱验证码
   */
  const handleSendCode = async () => {
    if (!formData.email) {
      message.error('请输入邮箱');
      return;
    }

    setSendingCode(true);
    try {
      await authService.sendVerificationCode({
        email: formData.email,
        type: 'register',
      });
      message.success('验证码已发送，请查收邮件');
      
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
    } catch (error) {
      message.error('发送验证码失败');
    } finally {
      setSendingCode(false);
    }
  };

  /**
   * 处理注册提交
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证表单
    if (!formData.email || !formData.name || !formData.password || !formData.confirmPassword || !formData.code) {
      message.error('请填写完整信息');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      message.error('两次输入的密码不一致');
      return;
    }

    if (formData.password.length < 6) {
      message.error('密码至少6位');
      return;
    }

    setLoading(true);
    
    try {
      const response = await authService.registerWithCode({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        code: formData.code,
      });
      
      setAuthUser(response);
      message.success('注册成功，已自动登录');
      setLocation('/dashboard');
    } catch (error: any) {
      message.error(error.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      logo={<img src={logo} alt="Logo" className="h-12 w-12" />}
      title="注册账号"
      subtitle="创建您的账号，开始使用"
      footer={
        <span>
          已有账号？{' '}
          <a 
            href="#" 
            className="text-primary hover:text-primary/90 font-medium transition-colors"
            onClick={(e) => {
              e.preventDefault();
              setLocation('/login');
            }}
          >
            立即登录
          </a>
        </span>
      }
    >
      <Card className="shadow-xl border-0 p-6">
        <Form onSubmit={handleSubmit}>
          <FormItem label="姓名" required>
            <Input 
              placeholder="请输入您的姓名"
              leftIcon={<User size={18} />}
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              autoFocus
            />
          </FormItem>
          
          <FormItem label="邮箱" required>
            <div className="flex gap-0">
              <div className="flex-1">
                <Input 
                  placeholder="请输入用户名"
                  leftIcon={<Mail size={18} />}
                  value={formData.emailUsername}
                  onChange={(e) => handleEmailUsernameChange(e.target.value)}
                  className="rounded-r-none border-r-0"
                />
              </div>
              <div className="w-32">
                <Select 
                  value={formData.emailDomain}
                  onValueChange={handleEmailDomainChange}
                >
                  <SelectTrigger className="rounded-l-none h-10 border-l-0">
                    <SelectValue placeholder="选择邮箱域名" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="@qq.com">@qq.com</SelectItem>
                    <SelectItem value="@163.com">@163.com</SelectItem>
                    <SelectItem value="@139.com">@139.com</SelectItem>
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
                disabled={countdown > 0}
                className="whitespace-nowrap"
              >
                {countdown > 0 ? `${countdown}秒` : '获取验证码'}
              </Button>
            </div>
          </FormItem>
          
          <FormItem label="验证码" required>
            <Input 
              placeholder="请输入邮箱验证码"
              leftIcon={<Key size={18} />}
              value={formData.code}
              onChange={(e) => setFormData({...formData, code: e.target.value})}
              maxLength={6}
            />
          </FormItem>
          
          <FormItem label="密码" required>
            <InputPassword 
              placeholder="请设置密码（至少6位）"
              leftIcon={<Lock size={18} />}
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </FormItem>
          
          <FormItem label="确认密码" required>
            <InputPassword 
              placeholder="请再次输入密码"
              leftIcon={<Lock size={18} />}
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
            />
          </FormItem>

          <Button type="submit" block loading={loading} size="lg" className="w-full mt-4">
            注册
          </Button>
        </Form>
      </Card>
    </AuthLayout>
  );
};

export default Register;
