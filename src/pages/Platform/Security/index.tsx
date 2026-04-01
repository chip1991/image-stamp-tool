import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PageContainer } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { Label } from '@/components/ui/Label';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { InputPassword } from '@/components/ui/InputPassword';
import { Switch } from '@/components/ui/Switch';
import { useMessage } from '@/components/ui/Message';
import { mockSecuritySettings } from '@/mocks/securityData';
import { Save, Mail, MessageSquare, TestTube, Github, Smile } from 'lucide-react';
import { securityService, SmtpConfig, WechatConfig, QQConfig, GitHubConfig, TestSmtpResponse } from '@/services/securityService';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';

const securitySchema = z.object({
  passwordPolicy: z.object({
    minLength: z.number().min(6).max(32),
    requireUppercase: z.boolean(),
    requireLowercase: z.boolean(),
    requireNumbers: z.boolean(),
    requireSymbols: z.boolean(),
    expirationDays: z.number().min(0).max(365),
  }),
  loginPolicy: z.object({
    maxFailedAttempts: z.number().min(1).max(10),
    lockoutDurationMinutes: z.number().min(1).max(1440),
  }),
  sessionPolicy: z.object({
    sessionTimeoutMinutes: z.number().min(5).max(1440),
  }),
  mfa: z.object({
    enforceMFA: z.boolean(),
    allowedMethods: z.array(z.string()),
  }),
});

type SecurityFormValues = z.infer<typeof securitySchema>;

const PlatformSecurity = () => {
  const { t } = useTranslation();
  const message = useMessage();
  const [loading, setLoading] = useState(false);
  const [smtpLoading, setSmtpLoading] = useState(false);
  const [wechatLoading, setWechatLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [testEmail, setTestEmail] = useState('');

  const [smtpConfig, setSmtpConfig] = useState<SmtpConfig>({
    host: '',
    port: 587,
    user: '',
    password: '',
    from: '',
  });

  const [wechatConfig, setWechatConfig] = useState<WechatConfig>({
    appId: '',
    appSecret: '',
  });

  const [qqConfig, setQQConfig] = useState<QQConfig>({
    appId: '',
    appSecret: '',
  });

  const [githubConfig, setGithubConfig] = useState<GitHubConfig>({
    clientId: '',
    clientSecret: '',
  });

  const [qqLoading, setQQLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);

  const form = useForm<SecurityFormValues>({
    resolver: zodResolver(securitySchema),
    defaultValues: mockSecuritySettings,
  });

  /**
   * 加载SMTP配置
   */
  const loadSmtpConfig = async () => {
    try {
      const config = await securityService.getSmtpConfig();
      setSmtpConfig(config);
    } catch (error) {
      console.error('Failed to load SMTP config:', error);
    }
  };

  /**
   * 加载微信配置
   */
  const loadWechatConfig = async () => {
    try {
      const config = await securityService.getWechatConfig();
      setWechatConfig(config);
    } catch (error) {
      console.error('Failed to load wechat config:', error);
    }
  };

  /**
   * 加载QQ配置
   */
  const loadQQConfig = async () => {
    try {
      const config = await securityService.getQQConfig();
      setQQConfig(config);
    } catch (error) {
      console.error('Failed to load QQ config:', error);
    }
  };

  /**
   * 加载GitHub配置
   */
  const loadGithubConfig = async () => {
    try {
      const config = await securityService.getGitHubConfig();
      setGithubConfig(config);
    } catch (error) {
      console.error('Failed to load GitHub config:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'email') {
      loadSmtpConfig();
    } else if (activeTab === 'wechat') {
      loadWechatConfig();
    } else if (activeTab === 'qq') {
      loadQQConfig();
    } else if (activeTab === 'github') {
      loadGithubConfig();
    }
  }, [activeTab]);

  useEffect(() => {
    /**
     * 组件挂载时加载配置
     */
    const preloadConfigs = async () => {
      try {
        await Promise.all([
          loadSmtpConfig(),
          loadWechatConfig(),
          loadQQConfig(),
          loadGithubConfig(),
        ]);
      } catch (error) {
        console.error('Failed to preload configs:', error);
      }
    };
    preloadConfigs();
  }, []);

  /**
   * 保存通用安全设置
   */
  const onSubmit = async (data: SecurityFormValues) => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log('Saved security settings:', data);
    message.success(t('common.saveSuccess'));
    setLoading(false);
  };

  /**
   * 保存SMTP配置
   */
  const handleSaveSmtpConfig = async () => {
    setSmtpLoading(true);
    try {
      await securityService.saveSmtpConfig(smtpConfig);
      message.success('SMTP配置保存成功');
      await loadSmtpConfig();
    } catch (error) {
      console.error('Failed to save SMTP config:', error);
      message.error('保存失败');
    } finally {
      setSmtpLoading(false);
    }
  };

  /**
   * 保存微信配置
   */
  const handleSaveWechatConfig = async () => {
    setWechatLoading(true);
    try {
      await securityService.saveWechatConfig(wechatConfig);
      message.success('微信配置保存成功');
      await loadWechatConfig();
    } catch (error) {
      console.error('Failed to save wechat config:', error);
      message.error('保存失败');
    } finally {
      setWechatLoading(false);
    }
  };

  /**
   * 保存QQ配置
   */
  const handleSaveQQConfig = async () => {
    setQQLoading(true);
    try {
      await securityService.saveQQConfig(qqConfig);
      message.success('QQ配置保存成功');
      await loadQQConfig();
    } catch (error) {
      console.error('Failed to save QQ config:', error);
      message.error('保存失败');
    } finally {
      setQQLoading(false);
    }
  };

  /**
   * 保存GitHub配置
   */
  const handleSaveGithubConfig = async () => {
    setGithubLoading(true);
    try {
      await securityService.saveGitHubConfig(githubConfig);
      message.success('GitHub配置保存成功');
      await loadGithubConfig();
    } catch (error) {
      console.error('Failed to save GitHub config:', error);
      message.error('保存失败');
    } finally {
      setGithubLoading(false);
    }
  };

  /**
   * 打开测试对话框
   */
  const handleOpenTestDialog = () => {
    setTestEmail('');
    setTestDialogOpen(true);
  };

  /**
   * 测试 SMTP 连接
   */
  const handleTestSmtpConnection = async () => {
    setTestLoading(true);
    try {
      const result: TestSmtpResponse = await securityService.testSmtpConnection(testEmail || undefined);
      if (result.success) {
        message.success(result.message);
        setTestDialogOpen(false);
      } else {
        message.error(result.message || 'SMTP 连接失败');
      }
    } catch (error: any) {
      console.error('Failed to test SMTP connection:', error);
      message.error(error.message || '测试失败，请检查 SMTP 配置');
    } finally {
      setTestLoading(false);
    }
  };

  return (
    <PageContainer
      title={t('menu.securitySettings')}
      description={t('security.description')}
    >
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* 标签列表容器设置邮箱设置标签?*/}
        <TabsList className="mb-6">
          <TabsTrigger value="general">通用设置</TabsTrigger>
          <TabsTrigger value="email">
            <Mail className="w-4 h-4 mr-2" />
            邮箱配置
          </TabsTrigger>
          <TabsTrigger value="wechat">
            <MessageSquare className="w-4 h-4 mr-2" />
            微信配置
          </TabsTrigger>
          <TabsTrigger value="qq">
            <Smile className="w-4 h-4 mr-2" />
            QQ配置
          </TabsTrigger>
          <TabsTrigger value="github">
            <Github className="w-4 h-4 mr-2" />
            GitHub配置
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Password Policy */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('security.passwordPolicy.title')}</CardTitle>
                  <CardDescription>
                    {t('security.passwordPolicy.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="passwordPolicy.minLength"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('security.passwordPolicy.minLength')}</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={(event) => field.onChange(event.target.valueAsNumber)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="passwordPolicy.expirationDays"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('security.passwordPolicy.expirationDays')}</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={(event) => field.onChange(event.target.valueAsNumber)}
                            />
                          </FormControl>
                          <FormDescription>{t('security.passwordPolicy.expirationDescription')}</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
                    <FormField
                      control={form.control}
                      name="passwordPolicy.requireUppercase"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                          <div className="space-y-0.5">
                            <FormLabel>{t('security.passwordPolicy.uppercase')}</FormLabel>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="passwordPolicy.requireLowercase"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                          <div className="space-y-0.5">
                            <FormLabel>{t('security.passwordPolicy.lowercase')}</FormLabel>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="passwordPolicy.requireNumbers"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                          <div className="space-y-0.5">
                            <FormLabel>{t('security.passwordPolicy.numbers')}</FormLabel>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="passwordPolicy.requireSymbols"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                          <div className="space-y-0.5">
                            <FormLabel>{t('security.passwordPolicy.symbols')}</FormLabel>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Login Policy */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('security.loginPolicy.title')}</CardTitle>
                  <CardDescription>
                    {t('security.loginPolicy.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="loginPolicy.maxFailedAttempts"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('security.loginPolicy.maxFailedAttempts')}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(event) => field.onChange(event.target.valueAsNumber)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="loginPolicy.lockoutDurationMinutes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('security.loginPolicy.lockoutDuration')}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(event) => field.onChange(event.target.valueAsNumber)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Session Policy */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('security.sessionPolicy.title')}</CardTitle>
                  <CardDescription>
                    {t('security.sessionPolicy.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="sessionPolicy.sessionTimeoutMinutes"
                    render={({ field }) => (
                      <FormItem className="max-w-md">
                        <FormLabel>{t('security.sessionPolicy.timeout')}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(event) => field.onChange(event.target.valueAsNumber)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* MFA Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('security.mfa.title')}</CardTitle>
                  <CardDescription>
                    {t('security.mfa.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="mfa.enforceMFA"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm max-w-md">
                        <div className="space-y-0.5">
                          <FormLabel>{t('security.mfa.enforce')}</FormLabel>
                          <FormDescription>
                            {t('security.mfa.enforceDescription')}
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button type="submit" loading={loading} className="min-w-[120px]">
                  <Save className="mr-2 h-4 w-4" />
                  {t('common.save')}
                </Button>
              </div>
            </form>
          </Form>
        </TabsContent>

        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle>SMTP 邮箱器器器配置</CardTitle>
              <CardDescription>
                配置用于发送邮件验证码和通知的 SMTP 器器器
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>SMTP 器器器地址</Label>
                  <Input
                    placeholder="smtp.example.com"
                    value={smtpConfig.host}
                    onChange={(e) => setSmtpConfig({...smtpConfig, host: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>端口</Label>
                  <Input
                    type="number"
                    placeholder="587"
                    value={smtpConfig.port}
                    onChange={(e) => setSmtpConfig({...smtpConfig, port: parseInt(e.target.value) || 587})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>用户名</Label>
                  <Input
                    placeholder="user@example.com"
                    value={smtpConfig.user}
                    onChange={(e) => setSmtpConfig({...smtpConfig, user: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>密码</Label>
                  <InputPassword
                    placeholder="输入密码"
                    value={smtpConfig.password}
                    onChange={(e) => setSmtpConfig({...smtpConfig, password: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>发件件地址</Label>
                <Input
                  placeholder="noreply@example.com"
                  value={smtpConfig.from}
                  onChange={(e) => setSmtpConfig({...smtpConfig, from: e.target.value})}
                />
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={handleOpenTestDialog} disabled={smtpLoading}>
                  <TestTube className="mr-2 h-4 w-4" />
                  测试连接
                </Button>
                <Button onClick={handleSaveSmtpConfig} loading={smtpLoading}>
                  <Save className="mr-2 h-4 w-4" />
                  保存配置
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wechat">
          <Card>
            <CardHeader>
              <CardTitle>微信开放平台配置</CardTitle>
              <CardDescription>
                配置用于微信扫码登录的 AppID 和 AppSecret
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>AppID</Label>
                <Input
                  placeholder="wx1234567890abcdef"
                  value={wechatConfig.appId}
                  onChange={(e) => setWechatConfig({...wechatConfig, appId: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>AppSecret</Label>
                <InputPassword
                  placeholder="输入 AppSecret"
                  value={wechatConfig.appSecret}
                  onChange={(e) => setWechatConfig({...wechatConfig, appSecret: e.target.value})}
                />
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={handleSaveWechatConfig} loading={wechatLoading}>
                  <Save className="mr-2 h-4 w-4" />
                  保存配置
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="qq">
          <Card>
            <CardHeader>
              <CardTitle>QQ开放平台配置</CardTitle>
              <CardDescription>
                配置用于QQ快捷登录的 AppID 和 AppSecret
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>AppID</Label>
                <Input
                  placeholder="123456789"
                  value={qqConfig.appId}
                  onChange={(e) => setQQConfig({...qqConfig, appId: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>AppSecret</Label>
                <InputPassword
                  placeholder="输入 AppSecret"
                  value={qqConfig.appSecret}
                  onChange={(e) => setQQConfig({...qqConfig, appSecret: e.target.value})}
                />
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={handleSaveQQConfig} loading={qqLoading}>
                  <Save className="mr-2 h-4 w-4" />
                  保存配置
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="github">
          <Card>
            <CardHeader>
              <CardTitle>GitHub OAuth配置</CardTitle>
              <CardDescription>
                配置用于GitHub登录的 Client ID 和 Client Secret
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Client ID</Label>
                <Input
                  placeholder="Iv1.abcdef1234567890"
                  value={githubConfig.clientId}
                  onChange={(e) => setGithubConfig({...githubConfig, clientId: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Client Secret</Label>
                <InputPassword
                  placeholder="输入 Client Secret"
                  value={githubConfig.clientSecret}
                  onChange={(e) => setGithubConfig({...githubConfig, clientSecret: e.target.value})}
                />
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={handleSaveGithubConfig} loading={githubLoading}>
                  <Save className="mr-2 h-4 w-4" />
                  保存配置
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 测试 SMTP 连接对话框 */}
        <Dialog open={testDialogOpen} onOpenChange={setTestDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>测试 SMTP 连接</DialogTitle>
              <DialogDescription>
                验证 SMTP 配置是否正确，可以选择发送测试邮件
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="test-email">测试邮箱（可选）</Label>
                <Input
                  id="test-email"
                  type="email"
                  placeholder="example@email.com"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  如果不填写，仅验证 SMTP 连接；填写后会发送测试邮件到该地址
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setTestDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleTestSmtpConnection} loading={testLoading}>
                <TestTube className="mr-2 h-4 w-4" />
                开始测试
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Tabs>
    </PageContainer>
  );
};

export default PlatformSecurity;
