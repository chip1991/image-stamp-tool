export type PermissionType = 'read' | 'write' | 'delete' | 'manage';
export type RoleType = 'platform' | 'tenant';

export interface Permission {
  id: string;
  code: string;
  name: string;
  description?: string;
  type: PermissionType;
  group: string; // e.g., 'user', 'tenant', 'system'
}

export interface Role {
  id: string;
  name: string;
  code: string;
  description?: string;
  type: RoleType;
  tenantId?: string; // Null for platform roles
  permissions: string[]; // List of Permission IDs
  isSystem?: boolean; // System roles cannot be deleted
  createdAt: string;
  updatedAt: string;
}

export interface RoleListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  type?: RoleType;
  tenantId?: string;
}

export interface RoleListResponse {
  items: Role[];
  total: number;
}
