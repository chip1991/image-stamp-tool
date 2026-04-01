import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'wouter';
import { User } from '@/types/user';
import { PermissionCode, ROLE_PERMISSIONS } from '@/config/permissions';
import { authService, LoginResponse } from '@/services/authService';

interface AuthContextType {
  user: User | null;
  permissions: PermissionCode[];
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  hasPermission: (permission: PermissionCode) => boolean;
  setAuthUser: (authResponse: LoginResponse) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * 设置认证用户信息
 */
const formatUserFromAuth = (authUser: any): User => {
  return {
    id: authUser.id,
    email: authUser.email,
    name: authUser.name,
    role: (authUser.role?.code || 'user').toLowerCase(),
    roleId: authUser.roleId,
    roleName: authUser.role?.name,
    status: 'active',
    createdAt: authUser.createdAt,
    avatar: undefined,
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<PermissionCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();



  // Update permissions whenever user changes
  useEffect(() => {
    if (user && user.role) {
      const userPermissions = ROLE_PERMISSIONS[user.role] || [];
      setPermissions(userPermissions);
    } else {
      setPermissions([]);
    }
  }, [user]);

  useEffect(() => {
    // Check for stored session
    const storedUser = localStorage.getItem('trae_admin_user');
    const storedToken = localStorage.getItem('trae_admin_token');
    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (e) {
        localStorage.removeItem('trae_admin_user');
        localStorage.removeItem('trae_admin_token');
      }
    }
    setIsLoading(false);
  }, []);

  /**
   * 设置认证用户（供注册和登录使用）
   */
  const setAuthUser = (authResponse: LoginResponse) => {
    const formattedUser = formatUserFromAuth(authResponse.user);
    setUser(formattedUser);
    localStorage.setItem('trae_admin_user', JSON.stringify(formattedUser));
    localStorage.setItem('trae_admin_token', authResponse.access_token);
  };

  /**
   * 用户登录
   */
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await authService.login({ email, password });
      setAuthUser(response);
      setLocation('/resumes');
    } finally {
      setIsLoading(false);
    }
  };



  /**
   * 用户登出
   */
  const logout = () => {
    setUser(null);
    setPermissions([]);
    localStorage.removeItem('trae_admin_user');
    localStorage.removeItem('trae_admin_token');
    setLocation('/login');
  };

  const hasPermission = useCallback((permission: PermissionCode) => {
    return permissions.includes(permission);
  }, [permissions]);

  return (
    <AuthContext.Provider value={{ 
      user, 
      permissions, 
      isAuthenticated: !!user, 
      login, 
      logout, 
      isLoading,
      hasPermission,
      setAuthUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
