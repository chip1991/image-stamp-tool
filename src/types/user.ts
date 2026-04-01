export type UserStatus = 'active' | 'inactive' | 'suspended' | 'banned';
export type UserRole = 'admin' | 'user' | 'manager' | string;

export interface User {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  roleId?: string;
  roleName?: string;
  avatar?: string;
  status: UserStatus;
  createdAt: string;
  lastLogin?: string;
  phone?: string;
  orgId?: string;
  orgName?: string;
  departmentIds?: string[];
  roles?: string[];
}

export interface CreateUserDTO {
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  password?: string;
}

export interface UpdateUserDTO extends Partial<CreateUserDTO> {
  id: string;
}

export interface UserListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  departmentId?: string;
}

export interface UserListResponse {
  data: User[];
  total: number;
  page: number;
  pageSize: number;
  success: boolean;
}
