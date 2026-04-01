import { useState, useMemo, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ColumnDef } from '@tanstack/react-table';
import { Edit, Trash2, Plus, TestTube, Save } from 'lucide-react';
import { toast } from 'sonner';

import { PageContainer } from '@/components/layouts';
import { ProTable } from '@/components/shared/ProTable';
import { Button } from '@/components/ui/Button';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';

import { 
  modelConfigService, 
  ModelConfig, 
  CreateModelConfigRequest, 
  UpdateModelConfigRequest,
  TestConnectionResponse
} from '@/services/modelConfigService';
import { queryClient } from '@/lib/react-query';

const modelConfigSchema = z.object({
  apiUrl: z.string().url('请输入有效的 API 地址'),
  apiKey: z.string().min(1, 'API 密钥不能为空'),
  modelId: z.string().min(1, '模型 ID 不能为空'),
  modelName: z.string().min(1, '模型名称不能为空'),
});

type ModelConfigFormValues = z.infer<typeof modelConfigSchema>;

/**
 * 大模型配置页面组件
 */
const ModelConfigPage = () => {
  const [isModelDialogOpen, setIsModelDialogOpen] = useState(false);
  const [selectedModelConfig, setSelectedModelConfig] = useState<ModelConfig | null>(null);
  const [testLoading, setTestLoading] = useState(false);

  const form = useForm<ModelConfigFormValues>({
    resolver: zodResolver(modelConfigSchema),
    defaultValues: {
      apiUrl: '',
      apiKey: '',
      modelId: '',
      modelName: '',
    },
  });

  /**
   * 获取所有大模型配置列表
   */
  useEffect(() => {
    const fetchModelConfigs = async () => {
      try {
        await modelConfigService.getAllModelConfigs();
      } catch (error) {
        console.error('Failed to fetch model configs:', error);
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
      apiKey: '', // 不预填API密钥，因为后端不再返回
      modelId: config.modelId,
      modelName: config.modelName,
    });
    setIsModelDialogOpen(true);
  }, [form]);

  /**
   * 处理删除大模型配置
   * @param id 配置 ID
   */
  const handleDeleteModel = useCallback(async (id: string) => {
    if (confirm('确定要删除此大模型配置吗？')) {
      try {
        await modelConfigService.deleteModelConfig(id);
        toast.success('大模型配置删除成功');
        queryClient.invalidateQueries({ queryKey: ['model-configs'] });
      } catch (error) {
        console.error(error);
        toast.error('大模型配置删除失败');
      }
    }
  }, []);

  /**
   * 处理测试连接
   * @param id 配置 ID
   */
  const handleTestConnection = useCallback(async (id: string) => {
    setTestLoading(true);
    try {
      const result: TestConnectionResponse = await modelConfigService.testModelConnection(id);
      if (result.success) {
        toast.success('连接测试成功');
      } else {
        toast.error(result.message || '连接测试失败');
      }
    } catch (error: any) {
      console.error('Failed to test connection:', error);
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

  const modelColumns: ColumnDef<ModelConfig>[] = useMemo(() => [
    {
      accessorKey: 'modelName',
      header: '模型名称',
    },
    {
      accessorKey: 'modelId',
      header: '模型 ID',
    },
    {
      accessorKey: 'apiUrl',
      header: 'API 地址',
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

  const modelRequest = async (params: { page: number; pageSize: number }) => {
    const data = await modelConfigService.getAllModelConfigs();
    const start = (params.page - 1) * params.pageSize;
    const end = start + params.pageSize;
    return {
      data: data.slice(start, end),
      total: data.length,
      success: true
    };
  };

  return (
    <PageContainer title="大模型配置" description="管理 AI 大模型的 API 配置">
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

      <Dialog open={isModelDialogOpen} onOpenChange={setIsModelDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{selectedModelConfig ? '编辑模型配置' : '添加模型配置'}</DialogTitle>
            <DialogDescription>
              {selectedModelConfig ? '修改现有模型的 API 配置' : '添加新的 AI 大模型配置'}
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
                    <FormLabel>模型 ID</FormLabel>
                    <FormControl>
                      <Input placeholder="请输入模型 ID" {...field} />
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
                    <FormLabel>API 地址</FormLabel>
                    <FormControl>
                      <Input placeholder="请输入 API 地址" {...field} />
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
                    <FormLabel>API 密钥</FormLabel>
                    <FormControl>
                      <InputPassword placeholder="请输入 API 密钥" showToggle={!selectedModelConfig} {...field} />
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
                  {selectedModelConfig ? '保存修改' : '创建配置'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
};

export default ModelConfigPage;
