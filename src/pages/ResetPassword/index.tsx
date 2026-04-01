import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { SimpleForm as Form, SimpleFormItem as FormItem } from '@/components/ui/SimpleForm';
import { Input } from '@/components/ui/Input';
import { InputPassword } from '@/components/ui/InputPassword';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useMessage } from '@/components/ui/Message';
import logo from '@/assets/images/logo.svg';
import { Mail, Key, Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { authService } from '@/services/authService';

export const ResetPassword: React.FC = () => {
  const [location, setLocation] = useLocation();
  const message = useMessage();
  const [loading, setLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    code: '',
    newPassword: '',
    confirmPassword: '',
  });

  /**
   * 从 URL 参数获取邮箱
   */
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1]);
    const email = params.get('email');
    if (email) {
      setFormData(prev => ({ ...prev, email: decodeURIComponent(email) }));
    } else {
      message.error('无效的请求，请重新操作');
      setTimeout(() => setLocation('/forgot-password'), 2000);
    }
  }, [location, setLocation, message]);

  /**
   * 处理重置密码提交
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证表单
    if (!formData.email || !formData.code || !formData.newPassword || !formData.confirmPassword) {
      message.error('请填写完整信息');
      return;
    }

    const codeRegex = /^\d{6}$/;
    if (!codeRegex.test(formData.code)) {
      message.error('请输入6位数字验证码');
      return;
    }

    if (formData.newPassword.length < 6) {
      message.error('密码至少6位');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      message.error('两次输入的密码不一致');
      return;
    }

    setLoading(true);
    
    try {
      await authService.resetPassword({
        email: formData.email,
        code: formData.code,
        newPassword: formData.newPassword,
      });
      
      message.success('密码重置成功');
      setResetSuccess(true);
      
      // 3秒后跳转到登录页面
      setTimeout(() => {
        setLocation('/login');
      }, 3000);
    } catch (error: any) {
      message.error(error.message || '重置密码失败');
    } finally {
      setLoading(false);
    }
  };

  // 重置成功页面
  if (resetSuccess) {
    return (
      <AuthLayout
        logo={<img src={logo} alt="Logo" className="h-12 w-12" />}
        title="密码重置成功"
        subtitle="您的密码已成功重置，即将跳转到登录页面"
      >
        <Card className="shadow-xl border-0 p-6 text-center">
          <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <p className="text-gray-600 mb-6">
            密码重置成功！您现在可以使用新密码登录了。
          </p>
          <p className="text-sm text-gray-500">
            3秒后自动跳转到登录页面...
          </p>
          <Button 
            type="button"
            className="mt-6"
            onClick={() => setLocation('/login')}
          >
            立即登录
            <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
          </Button>
        </Card>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      logo={<img src={logo} alt="Logo" className="h-12 w-12" />}
      title="重置密码"
      subtitle="请输入验证码和新密码"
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
        <Form onSubmit={handleSubmit}>
          <FormItem label="邮箱" required>
            <Input 
              placeholder="请输入邮箱"
              leftIcon={<Mail size={18} />}
              value={formData.email}
              disabled
            />
          </FormItem>
          
          <FormItem label="验证码" required>
            <Input 
              placeholder="请输入6位验证码"
              leftIcon={<Key size={18} />}
              value={formData.code}
              onChange={(e) => setFormData({...formData, code: e.target.value})}
              maxLength={6}
            />
          </FormItem>
          
          <FormItem label="新密码" required>
            <InputPassword 
              placeholder="请输入新密码（至少6位）"
              leftIcon={<Lock size={18} />}
              value={formData.newPassword}
              onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
            />
          </FormItem>
          
          <FormItem label="确认密码" required>
            <InputPassword 
              placeholder="请再次输入新密码"
              leftIcon={<Lock size={18} />}
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
            />
          </FormItem>

          <div className="flex gap-3 mt-4">
            <Button 
              type="button"
              variant="secondary"
              block
              onClick={() => setLocation('/forgot-password')}
            >
              上一步
            </Button>
            <Button 
              type="submit"
              block
              loading={loading}
            >
              重置密码
            </Button>
          </div>
        </Form>
      </Card>
    </AuthLayout>
  );
};

export default ResetPassword;
