import { User, CreateUserDTO, UpdateUserDTO } from '@/types/user';
import { Role, CreateRoleDTO, UpdateRoleDTO, Permission } from '@/types/role';

export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

/**
 * @deprecated mockService is deprecated. Please use MSW handlers in src/mocks/handlers.ts instead.
 */
export const mockRequest = async <T>(data: T, ms: number = 800): Promise<ApiResponse<T>> => {
  await delay(ms);
  return {
    data,
    status: 200,
    message: 'Success'
  };
};

// Mock Data
let users: User[] = [
  {
    id: '1',
    name: 'admin',
    email: 'admin@example.com',
    role: 'admin',
    status: 'active',
    avatar: 'https://github.com/shadcn.png',
    lastLogin: '2024-01-20T10:00:00Z',
    createdAt: '2023-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'john_doe',
    email: 'john@example.com',
    role: 'manager',
    status: 'active',
    lastLogin: '2024-01-22T14:30:00Z',
    createdAt: '2023-05-15T00:00:00Z'
  },
  {
    id: '3',
    name: 'jane_smith',
    email: 'jane@example.com',
    role: 'user',
    status: 'inactive',
    lastLogin: '2023-12-25T09:15:00Z',
    createdAt: '2023-06-20T00:00:00Z'
  }
];

export const userService = {
  getUsers: async (): Promise<ApiResponse<User[]>> => {
    return mockRequest([...users]);
  },

  getUserById: async (id: string): Promise<ApiResponse<User | null>> => {
    const user = users.find(u => u.id === id) || null;
    return mockRequest(user);
  },

  createUser: async (data: CreateUserDTO): Promise<ApiResponse<User>> => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      createdAt: new Date().toISOString()
    };
    users = [newUser, ...users];
    return mockRequest(newUser);
  },

  updateUser: async (data: UpdateUserDTO): Promise<ApiResponse<User>> => {
    const index = users.findIndex(u => u.id === data.id);
    if (index === -1) throw new Error('User not found');
    
    users[index] = { ...users[index], ...data };
    return mockRequest(users[index]);
  },

  deleteUser: async (id: string): Promise<ApiResponse<boolean>> => {
    users = users.filter(u => u.id !== id);
    return mockRequest(true);
  }
};

// Mock Data - Permissions
const permissions: Permission[] = [
  {
    id: 'dashboard',
    code: 'dashboard',
    name: 'Dashboard',
    type: 'menu',
    children: [
      { id: 'dashboard:view', code: 'dashboard:view', name: 'View Dashboard', type: 'button' }
    ]
  },
  {
    id: 'user',
    code: 'user',
    name: 'User Management',
    type: 'menu',
    children: [
      { id: 'user:view', code: 'user:view', name: 'View Users', type: 'button' },
      { id: 'user:create', code: 'user:create', name: 'Create User', type: 'button' },
      { id: 'user:edit', code: 'user:edit', name: 'Edit User', type: 'button' },
      { id: 'user:delete', code: 'user:delete', name: 'Delete User', type: 'button' },
    ]
  },
  {
    id: 'role',
    code: 'role',
    name: 'Role Management',
    type: 'menu',
    children: [
      { id: 'role:view', code: 'role:view', name: 'View Roles', type: 'button' },
      { id: 'role:create', code: 'role:create', name: 'Create Role', type: 'button' },
      { id: 'role:edit', code: 'role:edit', name: 'Edit Role', type: 'button' },
      { id: 'role:delete', code: 'role:delete', name: 'Delete Role', type: 'button' },
    ]
  }
];

let roles: Role[] = [
  {
    id: '1',
    name: 'Administrator',
    code: 'admin',
    description: 'System Administrator with full access',
    status: 'active',
    permissionIds: ['dashboard', 'dashboard:view', 'user', 'user:view', 'user:create', 'user:edit', 'user:delete', 'role', 'role:view', 'role:create', 'role:edit', 'role:delete'],
    createdAt: '2023-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Manager',
    code: 'manager',
    description: 'Department Manager',
    status: 'active',
    permissionIds: ['dashboard', 'dashboard:view', 'user', 'user:view'],
    createdAt: '2023-01-02T00:00:00Z'
  },
  {
    id: '3',
    name: 'User',
    code: 'user',
    description: 'Regular User',
    status: 'active',
    permissionIds: ['dashboard', 'dashboard:view'],
    createdAt: '2023-01-03T00:00:00Z'
  }
];

export const roleService = {
  getRoles: async (): Promise<ApiResponse<Role[]>> => {
    return mockRequest([...roles]);
  },
  
  getPermissions: async (): Promise<ApiResponse<Permission[]>> => {
    return mockRequest([...permissions]);
  },

  createRole: async (data: CreateRoleDTO): Promise<ApiResponse<Role>> => {
    const newRole: Role = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      status: data.status || 'active',
      permissionIds: data.permissionIds || [],
      createdAt: new Date().toISOString()
    };
    roles = [newRole, ...roles];
    return mockRequest(newRole);
  },

  updateRole: async (id: string, data: UpdateRoleDTO): Promise<ApiResponse<Role>> => {
    const index = roles.findIndex(r => r.id === id);
    if (index === -1) throw new Error('Role not found');
    
    roles[index] = { ...roles[index], ...data };
    return mockRequest(roles[index]);
  },

  deleteRole: async (id: string): Promise<ApiResponse<boolean>> => {
    roles = roles.filter(r => r.id !== id);
    return mockRequest(true);
  }
};
