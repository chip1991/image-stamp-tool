export interface Permission {
  id: string;
  code: string;
  name: string;
  type: 'menu' | 'button' | 'api';
  parentId?: string;
  children?: Permission[];
}

export interface Role {
  id: string;
  name: string;
  code: string;
  description?: string;
  status: 'active' | 'inactive';
  permissionIds: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface CreateRoleDTO {
  name: string;
  code: string;
  description?: string;
  status?: 'active' | 'inactive';
  permissionIds?: string[];
}

export type UpdateRoleDTO = Partial<CreateRoleDTO>;
