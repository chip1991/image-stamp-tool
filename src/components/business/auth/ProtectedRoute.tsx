import React from 'react';
import { Redirect } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { Spin } from '@/components/ui/Spin';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  console.log('[Debug] ProtectedRoute', { isAuthenticated, isLoading });

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Spin size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return <>{children}</>;
};
