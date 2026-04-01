import React, { useEffect, useMemo } from 'react';
import { useForm, Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from '@/components/ui/Label';
import { Avatar } from '@/components/ui/Avatar';
import { Upload } from '@/components/ui/Upload';
import { PlatformUser } from '@/mocks/platformUserData';
import { Role } from '@/types/role';
import { userService } from '@/services/userService';

type UserFormValues = {
  name: string;
  email: string;
  role: string;
  roleId?: string;
  status: 'active' | 'inactive' | 'suspended' | 'banned';
  avatar?: string;
  phone?: string;
  roleIds: string[];
};

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: PlatformUser | null;
  userType: 'platform' | 'tenant';
  roles?: Role[];
  onSuccess: () => void;
}

export const UserFormDialog: React.FC<UserFormDialogProps> = ({
  open,
  onOpenChange,
  initialData,
  userType,
  roles = [],
  onSuccess,
}) => {
  const { t } = useTranslation();
  const isEdit = !!initialData;

  const formSchema = useMemo(
    () =>
      z.object({
        name: z.string().min(2, t('user.form.name.error.min', '姓名至少需要2个字符')),
        email: z.string().email(t('user.form.email.error', '无效的邮箱地址')),
        role: z.string().min(1, t('user.form.role.error', '请选择角色')),
        roleId: z.string().optional(),
        status: z.enum(['active', 'inactive', 'suspended', 'banned']),
        avatar: z.string().optional(),
        phone: z.string().optional(),
        roleIds: z.array(z.string()).optional(),
      }),
    [t]
  );

  const form = useForm<UserFormValues>({
    resolver: zodResolver(formSchema) as Resolver<UserFormValues>,
    defaultValues: {
      name: '',
      email: '',
      role: '',
      roleId: '',
      status: 'active',
      avatar: '',
      phone: '',
      roleIds: [],
    },
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        form.reset({
          name: initialData.name,
          email: initialData.email,
          role: initialData.role,
          roleId: initialData.roleId || '',
          status: initialData.status,
          avatar: initialData.avatar || '',
          phone: initialData.phone || '',
          roleIds: initialData.roles || initialData.tenantRoles || [],
        });
      } else {
        form.reset({
          name: '',
          email: '',
          role: '',
          roleId: '',
          status: 'active',
          avatar: '',
          phone: '',
          roleIds: [],
        });
      }
    }
  }, [open, initialData, form]);

  const handleAvatarUpload = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        form.setValue('avatar', e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (values: UserFormValues) => {
    try {
      if (isEdit && initialData) {
        await userService.updatePlatformUser(initialData.id, values);
        toast.success(t('user.message.updateSuccess', '用户更新成功'));
      } else {
        await userService.createPlatformUser({
          ...values,
          userType: userType,
        });
        toast.success(t('user.message.createSuccess', '用户创建成功'));
      }
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      toast.error(isEdit ? t('user.message.updateFailed', '用户更新失败') : t('user.message.createFailed', '用户创建失败'));
    }
  };

  const avatarUrl = form.watch('avatar');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {isEdit
              ? t('user.form.title.edit', '编辑用户')
              : t('user.form.title.create', '创建用户')}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? t('user.form.description.edit', '编辑用户信息')
              : t('user.form.description.create', '创建新的平台用户')}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>{t('user.form.avatar.label', '头像')}</Label>
                <div className="flex items-center gap-4">
                  {avatarUrl && (
                    <Avatar 
                      src={avatarUrl}
                      className="w-16 h-16"
                    />
                  )}
                  <div className="flex-1">
                    <Upload
                      maxFiles={1}
                      accept={{ 'image/*': [] }}
                      onUpload={handleAvatarUpload}
                      showList={false}
                      className="p-4"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('user.form.name.label', '姓名')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('user.form.name.placeholder', '请输入姓名')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('user.form.email.label', '邮箱')}</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder={t('user.form.email.placeholder', '请输入邮箱')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('user.form.phone.label', '手机号')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('user.form.phone.placeholder', '请输入手机号')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('user.form.status.label', '状态')}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('user.form.status.placeholder', '请选择状态')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">{t('common.status.active', '活跃')}</SelectItem>
                          <SelectItem value="inactive">{t('common.status.inactive', '非活跃')}</SelectItem>
                          <SelectItem value="suspended">{t('common.status.suspended', '已暂停')}</SelectItem>
                          <SelectItem value="banned">{t('common.status.banned', '已封禁')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('user.form.role.label', '主要角色')}</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('user.form.role.placeholder', '请选择角色')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {roles.length > 0 ? (
                          roles.map((role) => (
                            <SelectItem key={role.id} value={role.id}>
                              {role.name}
                            </SelectItem>
                          ))
                        ) : (
                          <>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="user">User</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="roleIds"
                render={() => (
                  <FormItem>
                    <div className="mb-4">
                      <FormLabel>{t('user.form.roles.label', '角色分配')}</FormLabel>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {roles.length > 0 ? (
                        roles.map((role) => (
                          <FormField
                          key={role.id}
                          control={form.control}
                          name="roleIds"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={role.id}
                                className="flex flex-row items-start space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(role.id)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...(field.value || []), role.id])
                                        : field.onChange(
                                            (field.value || []).filter(
                                              (value) => value !== role.id
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">
                                  {role.name}
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                        ))
                      ) : (
                        <>
                          <FormField
                            control={form.control}
                            name="roleIds"
                            render={({ field }) => {
                              return (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes('admin')}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...(field.value || []), 'admin'])
                                          : field.onChange(
                                              (field.value || []).filter(
                                                (value) => value !== 'admin'
                                              )
                                            );
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal">
                                    Admin
                                  </FormLabel>
                                </FormItem>
                              );
                            }}
                          />
                          <FormField
                            control={form.control}
                            name="roleIds"
                            render={({ field }) => {
                              return (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes('user')}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...(field.value || []), 'user'])
                                          : field.onChange(
                                              (field.value || []).filter(
                                                (value) => value !== 'user'
                                              )
                                            );
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal">
                                    User
                                  </FormLabel>
                                </FormItem>
                              );
                            }}
                          />
                          <FormField
                            control={form.control}
                            name="roleIds"
                            render={({ field }) => {
                              return (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes('manager')}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...(field.value || []), 'manager'])
                                          : field.onChange(
                                              (field.value || []).filter(
                                                (value) => value !== 'manager'
                                              )
                                            );
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal">
                                    Manager
                                  </FormLabel>
                                </FormItem>
                              );
                            }}
                          />
                        </>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t('common.action.cancel', '取消')}
              </Button>
              <Button type="submit">
                <Plus className="mr-2 h-4 w-4" />
                {isEdit ? t('common.action.update', '更新') : t('common.action.create', '创建')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

