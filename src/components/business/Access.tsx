import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { User } from '@/types/user';
import { PermissionCode } from '@/config/permissions';

interface AccessProps {
  accessible: boolean | string | string[] | PermissionCode | PermissionCode[] | ((user: User) => boolean);
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const Access: React.FC<AccessProps> = ({ accessible, fallback = null, children }) => {
  const { user, hasPermission } = useAuth();

  if (!user) {
    return <>{fallback}</>;
  }

  let hasAccess = false;

  if (typeof accessible === 'boolean') {
    hasAccess = accessible;
  } else if (typeof accessible === 'string') {
    // Check if it's a role or a permission
    // Heuristic: permissions usually have dots (e.g., 'user.create')
    if (accessible.includes('.')) {
      hasAccess = hasPermission(accessible as PermissionCode);
    } else {
      hasAccess = user.role === accessible;
    }
  } else if (Array.isArray(accessible)) {
    // Check if any match (OR logic)
    hasAccess = accessible.some(item => {
      if (item.includes('.')) {
        return hasPermission(item as PermissionCode);
      }
      return user.role === item;
    });
  } else if (typeof accessible === 'function') {
    hasAccess = accessible(user);
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};
