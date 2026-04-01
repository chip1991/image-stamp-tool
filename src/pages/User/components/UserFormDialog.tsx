import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';

import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Upload } from '@/components/ui/Upload';
import { User } from '@/types/user';
import { userService } from '@/services/userService';

const userSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  roleName: z.string().optional(),
  roleId: z.string().optional(),
  status: z.enum(['active', 'inactive', 'banned', 'suspended']),
  avatar: z.string().optional(),
});

type UserFormData = z.infer<typeof userSchema>;

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
  onSuccess: () => void;
}

const Label = ({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) => (
  <label htmlFor={htmlFor} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
    {children}
  </label>
);

export const UserFormDialog: React.FC<UserFormDialogProps> = ({
  open,
  onOpenChange,
  user,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const isEdit = !!user;
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: '',
      email: '',
      roleName: '普通用户',
      roleId: 'r1',
      status: 'active',
      avatar: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (user) {
        reset({
          name: user.name,
          email: user.email,
          roleName: user.roleName,
          roleId: user.roleId,
          status: user.status,
          avatar: user.avatar,
        });
      } else {
        reset({
          name: '',
          email: '',
          roleName: '普通用户',
          roleId: 'r1',
          status: 'active',
          avatar: '',
        });
      }
    }
  }, [open, user, reset]);

  const onSubmit = async (data: UserFormData) => {
    try {
      if (isEdit && user) {
        await userService.updateUser(user.id, data);
        toast.success('User updated successfully');
      } else {
        await userService.createUser(data);
        toast.success('User created successfully');
      }
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAvatarUpload = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        setValue('avatar', e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const avatarUrl = watch('avatar');

  return (
    <Modal 
      open={open} 
      onClose={() => onOpenChange(false)}
      title={isEdit ? 'Edit User' : 'Create User'}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} type="button">Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting} type="button">
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
        <div className="flex flex-col gap-4">
           <div className="flex flex-col gap-2">
            <Label>Avatar</Label>
            <div className="flex items-center gap-4">
              {avatarUrl && (
                 <img 
                   src={avatarUrl} 
                   alt="Avatar" 
                   className="w-16 h-16 rounded-full object-cover border border-border"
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
            <div className="space-y-2">
              <Label htmlFor="name">{t('user.form.username.label')}</Label>
              <Input id="name" {...register('name')} placeholder={t('user.form.username.placeholder')} />
              {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">{t('user.form.email.label')}</Label>
              <Input id="email" {...register('email')} placeholder={t('user.form.email.placeholder')} />
              {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="role">{t('user.form.role.label')}</Label>
              <Select 
                value={watch('roleName')} 
                onValueChange={(val) => {
                    setValue('roleName', val);
                    setValue('roleId', val === '超级管理员' ? 'r1' : 'r2');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('user.form.role.placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="超级管理员">超级管理员</SelectItem>
                  <SelectItem value="租户管理员">租户管理员</SelectItem>
                  <SelectItem value="普通用户">普通用户</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">{t('user.form.status.label')}</Label>
              <Select 
                value={watch('status')} 
                onValueChange={(val) => setValue('status', val as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('user.form.status.placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{t('common.status.active')}</SelectItem>
                  <SelectItem value="inactive">{t('common.status.inactive')}</SelectItem>
                  <SelectItem value="banned">{t('common.status.banned')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
};
