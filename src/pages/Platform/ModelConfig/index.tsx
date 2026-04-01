import { useState, useMemo, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ColumnDef } from '@tanstack/react-table';
import { Edit, Trash2, Plus, TestTube, Save, BadgeCheck, XCircle, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

import { PageContainer } from '@/components/layouts';
import { ProTable } from '@/components/shared/ProTable';
import { Button } from '@/components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { InputPassword } from '@/components/ui/InputPassword';
import { Switch } from '@/components/ui/Switch';
import { Label } from '@/components/ui/Label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { mockModelConfig, mockAgentConfigs } from '@/mocks/modelConfigData';
import { 
  modelConfigService, 
  ModelConfig, 
  CreateModelConfigRequest, 
  UpdateModelConfigRequest,
  AgentConfig,
  CreateAgentConfigRequest,
  UpdateAgentConfigRequest,
  TestAgentResponse
} from '@/services/modelConfigService';
import { queryClient } from '@/lib/react-query';

const modelConfigSchema = z.object({
  apiUrl: z.string().url('请输入有效的API地址'),
  apiKey: z.string().min(1, 'API密钥不能为空'),
  modelId: z.string().min(1, '模型ID不能为空'),
  modelName: z.string().min(1, '模型名称不能为空'),
});

type ModelConfigFormValues = z.infer<typeof modelConfigSchema>;

const agentConfigSchema = z.object({
  name: z.string().min(1, '名称不能为空'),
  description: z.string().optional(),
  modelConfigId: z.string().min(1, '请选择关联的大模型'),
  systemPrompt: z.string().min(1, '系统提示词不能为空'),
  enabled: z.boolean(),
  advancedParams: z.string().optional().refine((val) => {
    if (!val) return true;
    try {
      JSON.parse(val);
      return true;
    } catch {
      return false;
    }
  }, '高级参数必须是有效的JSON格式'),
});

type AgentConfigFormValues = z.infer<typeof agentConfigSchema>;

const PlatformModelConfig = () => {
  const [isModelDialogOpen, setIsModelDialogOpen] = useState(false);
  const [isAgentDialogOpen, setIsAgentDialogOpen] = useState(false);
  const [isTestAgentDialogOpen, setIsTestAgentDialogOpen] = useState(false);
  const [selectedModelConfig, setSelectedModelConfig] = useState<ModelConfig | null>(null);
  const [selectedAgentConfig, setSelectedAgentConfig] = useState<AgentConfig | null>(null);
  const [testLoading, setTestLoading] = useState(false);
  const [testAgentLoading, setTestAgentLoading] = useState(false);
  const [testInput, setTestInput] = useState('');
  const [testOutput, setTestOutput] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('model');
  const [modelConfigs, setModelConfigs] = useState<ModelConfig[]>([]);

  const form = useForm<ModelConfigFormValues>({
    resolver: zodResolver(modelConfigSchema),
    defaultValues: {
      apiUrl: '',
      apiKey: '',
      modelId: '',
      modelName: '',
    },
  });

  const agentForm = useForm<AgentConfigFormValues>({
    resolver: zodResolver(agentConfigSchema),
    defaultValues: {
      name: '',
      description: '',
      modelConfigId: '',
      systemPrompt: '',
      enabled: true,
      advancedParams: '',
    },
  });

  /**
   * 获取所有大模型配置列表
   */
  useEffect(() => {
    const fetchModelConfigs = async () => {
      try {
        const data = await modelConfigService.getAllModelConfigs();
        setModelConfigs(data);
      } catch (error) {
        console.error('Failed to fetch model configs, using mock data:', error);
        setModelConfigs([mockModelConfig]);
      }
    };
    fetchModelConfigs();
  }, []);

  /**
   * 处理创建大模型配置
   */
  const handleCreateModel = useCallback(() => {
    setSelectedModelConfig(null);
    form.reset({
      apiUrl: '',
      apiKey: '',
      modelId: '',
      modelName: '',
    });
    setIsModelDialogOpen(true);
  }, [form]);

  /**
   * 处理编辑大模型配置
   * @param config 配置对象
   */
  const handleEditModel = useCallback((config: ModelConfig) => {
    setSelectedModelConfig(config);
    form.reset({
      apiUrl: config.apiUrl,
      apiKey: config.apiKey,
      modelId: config.modelId,
      modelName: config.modelName,
    });
    setIsModelDialogOpen(true);
  }, [form]);

  /**
   * 处理删除大模型配置
   * @param id 配置ID
   */
  const handleDeleteModel = useCallback(async (id: string) => {
    if (confirm('确定要删除此模型配置吗？')) {
      try {
        await modelConfigService.deleteModelConfig(id);
        toast.success('模型配置删除成功');
        queryClient.invalidateQueries({ queryKey: ['model-configs'] });
      } catch (error) {
        console.error(error);
        toast.error('模型配置删除失败');
      }
    }
  }, []);

  /**
   * 处理测试连接
   * @param id 配置ID
   */
  const handleTestConnection = useCallback(async (id: string) => {
    setTestLoading(true);
    try {
      const result = await modelConfigService.testModelConnection(id);
      if (result.success) {
        toast.success(result.message || '连接测试成功');
      } else {
        toast.error(result.message || '连接测试失败');
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || '连接测试失败，请检查配置');
    } finally {
      setTestLoading(false);
    }
  }, []);

  /**
   * 处理大模型配置表单提交（创建或更新配置）
   * @param data 表单数据
   */
  const onModelSubmit = async (data: ModelConfigFormValues) => {
    try {
      if (selectedModelConfig) {
        await modelConfigService.updateModelConfig(selectedModelConfig.id, data as UpdateModelConfigRequest);
        toast.success('模型配置更新成功');
      } else {
        await modelConfigService.createModelConfig(data as CreateModelConfigRequest);
        toast.success('模型配置创建成功');
      }
      setIsModelDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['model-configs'] });
    } catch (error) {
      console.error(error);
      toast.error(selectedModelConfig ? '模型配置更新失败' : '模型配置创建失败');
    }
  };

  /**
   * 处理创建智能体配置
   */
  const handleCreateAgent = useCallback(() => {
    setSelectedAgentConfig(null);
    agentForm.reset({
      name: '',
      description: '',
      modelConfigId: '',
      systemPrompt: '',
      enabled: true,
      advancedParams: '',
    });
    setIsAgentDialogOpen(true);
  }, [agentForm]);

  /**
   * 处理编辑智能体配置
   * @param config 配置对象
   */
  const handleEditAgent = useCallback((config: AgentConfig) => {
    setSelectedAgentConfig(config);
    agentForm.reset({
      name: config.name,
      description: config.description,
      modelConfigId: config.modelConfigId,
      systemPrompt: config.systemPrompt,
      enabled: config.enabled,
      advancedParams: config.advancedParams ? JSON.stringify(config.advancedParams, null, 2) : '',
    });
    setIsAgentDialogOpen(true);
  }, [agentForm]);

  /**
   * 处理删除智能体配置
   * @param id 配置ID
   */
  const handleDeleteAgent = useCallback(async (id: string) => {
    if (confirm('确定要删除此智能体配置吗？')) {
      try {
        await modelConfigService.deleteAgentConfig(id);
        toast.success('智能体配置删除成功');
        queryClient.invalidateQueries({ queryKey: ['agent-configs'] });
      } catch (error) {
        console.error(error);
        toast.error('智能体配置删除失败');
      }
    }
  }, []);

  /**
   * 处理打开测试智能体对话框
   * @param config 智能体配置
   */
  const handleOpenTestAgent = useCallback((config: AgentConfig) => {
    setSelectedAgentConfig(config);
    setTestInput('');
    setTestOutput(null);
    setIsTestAgentDialogOpen(true);
  }, []);

  /**
   * 处理测试智能体
   */
  const handleTestAgent = useCallback(async () => {
    if (!selectedAgentConfig || !testInput.trim()) {
      toast.warning('请输入测试内容');
      return;
    }

    setTestAgentLoading(true);
    setTestOutput(null);
    try {
      const result: TestAgentResponse = await modelConfigService.testAgent(selectedAgentConfig.id, { input: testInput });
      if (result.success) {
        setTestOutput(result.output || '测试成功，但没有返回结果');
        toast.success('智能体测试成功');
      } else {
        toast.error(result.message || '智能体测试失败');
      }
    } catch (error: any) {
      console.error('Failed to test agent:', error);
      toast.error(error.message || '智能体测试失败，请检查配置');
    } finally {
      setTestAgentLoading(false);
    }
  }, [selectedAgentConfig, testInput]);

  /**
   * 处理智能体配置表单提交（创建或更新配置）
   * @param data 表单数据
   */
  const onAgentSubmit = async (data: AgentConfigFormValues) => {
    try {
      const requestData: CreateAgentConfigRequest | UpdateAgentConfigRequest = {
        name: data.name,
        description: data.description,
        modelConfigId: data.modelConfigId,
        systemPrompt: data.systemPrompt,
        enabled: data.enabled,
        advancedParams: data.advancedParams ? JSON.parse(data.advancedParams) : undefined,
      };

      if (selectedAgentConfig) {
        await modelConfigService.updateAgentConfig(selectedAgentConfig.id, requestData as UpdateAgentConfigRequest);
        toast.success('智能体配置更新成功');
      } else {
        await modelConfigService.createAgentConfig(requestData as CreateAgentConfigRequest);
        toast.success('智能体配置创建成功');
      }
      setIsAgentDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['agent-configs'] });
    } catch (error) {
      console.error(error);
      toast.error(selectedAgentConfig ? '智能体配置更新失败' : '智能体配置创建失败');
    }
  };

  const modelColumns: ColumnDef<ModelConfig>[] = useMemo(() => [
    {
      accessorKey: 'modelName',
      header: '模型名称',
    },
    {
      accessorKey: 'modelId',
      header: '模型ID',
    },
    {
      accessorKey: 'apiUrl',
      header: 'API地址',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground truncate max-w-xs">
          {row.original.apiUrl}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: '创建时间',
    },
    {
      id: 'actions',
      meta: {
        className: 'sticky right-0 bg-card group-hover:bg-muted/50 z-10 border-l border-border'
      },
      cell: ({ row }) => {
        const config = row.original;
        return (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleTestConnection(config.id)}
              disabled={testLoading}
            >
              <TestTube className="mr-1 h-3 w-3" />
              测试
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEditModel(config)}
            >
              <Edit className="mr-1 h-3 w-3" />
              编辑
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDeleteModel(config.id)}
              className="text-destructive border-destructive hover:bg-destructive/10"
            >
              <Trash2 className="mr-1 h-3 w-3" />
              删除
            </Button>
          </div>
        );
      }
    }
  ], [handleEditModel, handleDeleteModel, handleTestConnection, testLoading]);

  const agentColumns: ColumnDef<AgentConfig>[] = useMemo(() => [
    {
      accessorKey: 'name',
      header: '名称',
    },
    {
      accessorKey: 'modelConfigName',
      header: '关联大模型',
    },
    {
      accessorKey: 'enabled',
      header: '启用状态',
      cell: ({ row }) => (
        <div className="flex items-center">
          {row.original.enabled ? (
            <>
              <BadgeCheck className="h-4 w-4 text-green-500 mr-2" />
              <span className="text-green-600">启用</span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 text-red-500 mr-2" />
              <span className="text-red-600">禁用</span>
            </>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: '创建时间',
    },
    {
      id: 'actions',
      meta: {
        className: 'sticky right-0 bg-card group-hover:bg-muted/50 z-10 border-l border-border'
      },
      cell: ({ row }) => {
        const config = row.original;
        return (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleOpenTestAgent(config)}
              disabled={testAgentLoading || !config.enabled}
            >
              <MessageSquare className="mr-1 h-3 w-3" />
              测试
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEditAgent(config)}
            >
              <Edit className="mr-1 h-3 w-3" />
              编辑
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDeleteAgent(config.id)}
              className="text-destructive border-destructive hover:bg-destructive/10"
            >
              <Trash2 className="mr-1 h-3 w-3" />
              删除
            </Button>
          </div>
        );
      }
    }
  ], [handleEditAgent, handleDeleteAgent, handleOpenTestAgent, testAgentLoading]);

  const modelRequest = async (params: { page: number; pageSize: number }) => {
    try {
      const data = await modelConfigService.getAllModelConfigs();
      const start = (params.page - 1) * params.pageSize;
      const end = start + params.pageSize;
      return {
        data: data.slice(start, end),
        total: data.length,
        success: true
      };
    } catch (error) {
      console.error('Failed to fetch model configs, using mock data:', error);
      await new Promise(resolve => setTimeout(resolve, 300));
      const dataSource = [mockModelConfig];
      const start = (params.page - 1) * params.pageSize;
      const end = start + params.pageSize;
      return {
        data: dataSource.slice(start, end),
        total: dataSource.length,
        success: true
      };
    }
  };

  const agentRequest = async (params: { page: number; pageSize: number }) => {
    try {
      const data = await modelConfigService.getAllAgentConfigs();
      const start = (params.page - 1) * params.pageSize;
      const end = start + params.pageSize;
      return {
        data: data.slice(start, end),
        total: data.length,
        success: true
      };
    } catch (error) {
      console.error('Failed to fetch agent configs, using mock data:', error);
      await new Promise(resolve => setTimeout(resolve, 300));
      const dataSource = mockAgentConfigs.map(agent => ({
        ...agent,
        modelConfigName: modelConfigs.find(m => m.id === agent.modelConfigId)?.modelName || agent.modelConfigName
      }));
      const start = (params.page - 1) * params.pageSize;
      const end = start + params.pageSize;
      return {
        data: dataSource.slice(start, end),
        total: dataSource.length,
        success: true
      };
    }
  };

  return (
    <PageContainer title="模型与智能体配置" description="管理AI大模型和智能体的API配置">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="model">大模型配置</TabsTrigger>
          <TabsTrigger value="agent">智能体配置</TabsTrigger>
        </TabsList>

        <TabsContent value="model">
          <ProTable<ModelConfig>
            columns={modelColumns}
            request={modelRequest}
            rowKey="id"
            queryKey="model-configs"
            headerTitle="大模型配置列表"
            options={{
              density: true,
              reload: true,
              setting: true,
            }}
            toolBarRender={() => (
              <Button key="create" onClick={handleCreateModel}>
                <Plus className="mr-2 h-4 w-4" />
                添加配置
              </Button>
            )}
          />
        </TabsContent>

        <TabsContent value="agent">
          <ProTable<AgentConfig>
            columns={agentColumns}
            request={agentRequest}
            rowKey="id"
            queryKey="agent-configs"
            headerTitle="智能体配置列表"
            options={{
              density: true,
              reload: true,
              setting: true,
            }}
            toolBarRender={() => (
              <Button key="create" onClick={handleCreateAgent}>
                <Plus className="mr-2 h-4 w-4" />
                添加智能体
              </Button>
            )}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={isModelDialogOpen} onOpenChange={setIsModelDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{selectedModelConfig ? '编辑模型配置' : '添加模型配置'}</DialogTitle>
            <DialogDescription>
              {selectedModelConfig ? '修改现有模型的API配置' : '添加新的AI大模型配置'}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onModelSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="modelName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>模型名称</FormLabel>
                    <FormControl>
                      <Input placeholder="请输入模型名称" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="modelId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>模型ID</FormLabel>
                    <FormControl>
                      <Input placeholder="请输入模型ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="apiUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API地址</FormLabel>
                    <FormControl>
                      <Input placeholder="https://api.example.com/v1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="apiKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API密钥</FormLabel>
                    <FormControl>
                      <InputPassword placeholder="请输入API密钥" showToggle={!selectedModelConfig} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsModelDialogOpen(false)}>
                  取消
                </Button>
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" />
                  {selectedModelConfig ? '更新' : '保存'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAgentDialogOpen} onOpenChange={setIsAgentDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{selectedAgentConfig ? '编辑智能体配置' : '添加智能体配置'}</DialogTitle>
            <DialogDescription>
              {selectedAgentConfig ? '修改现有智能体的配置' : '添加新的智能体配置'}
            </DialogDescription>
          </DialogHeader>
          <Form {...agentForm}>
            <form onSubmit={agentForm.handleSubmit(onAgentSubmit)} className="space-y-4">
              <FormField
                control={agentForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>名称</FormLabel>
                    <FormControl>
                      <Input placeholder="请输入智能体名称" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={agentForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>描述</FormLabel>
                    <FormControl>
                      <Input placeholder="请输入智能体描述" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={agentForm.control}
                name="modelConfigId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>选择大模型</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="请选择关联的大模型" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {modelConfigs.map((config) => (
                          <SelectItem key={config.id} value={config.id}>
                            {config.modelName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={agentForm.control}
                name="systemPrompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>系统提示词</FormLabel>
                    <FormControl>
                      <textarea
                        className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="请输入系统提示词"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={agentForm.control}
                name="enabled"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">启用智能体</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        启用后，此智能体可以被正常使用
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={agentForm.control}
                name="advancedParams"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>高级参数 (JSON格式)</FormLabel>
                    <FormControl>
                      <textarea
                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder='{"temperature": 0.7, "maxTokens": 2000}'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAgentDialogOpen(false)}>
                  取消
                </Button>
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" />
                  {selectedAgentConfig ? '更新' : '保存'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* 测试智能体对话框 */}
      <Dialog open={isTestAgentDialogOpen} onOpenChange={setIsTestAgentDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>测试智能体: {selectedAgentConfig?.name}</DialogTitle>
            <DialogDescription>
              输入测试内容，验证智能体是否正常工作
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="test-input">测试内容</Label>
              <textarea
                id="test-input"
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="请输入测试内容..."
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                disabled={testAgentLoading}
              />
            </div>
            {testOutput && (
              <div className="space-y-2">
                <Label>测试结果</Label>
                <div className="rounded-md border bg-muted p-4 max-h-[200px] overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-sm">{testOutput}</pre>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsTestAgentDialogOpen(false)}
              disabled={testAgentLoading}
            >
              关闭
            </Button>
            <Button
              onClick={handleTestAgent}
              loading={testAgentLoading}
            >
              <TestTube className="mr-2 h-4 w-4" />
              开始测试
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
};

export default PlatformModelConfig;
