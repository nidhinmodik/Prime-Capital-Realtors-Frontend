'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('admin' | 'staff' | 'customer')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, isAuthChecked } = useAuthStore();

  useEffect(() => {
    console.log('[ProtectedRoute] state', {
      isLoading,
      isAuthenticated,
      isAuthChecked,
      userRole: user?.role,
      allowedRoles,
    });

    if (!isAuthChecked) return;
    if (isLoading) return;

    if (!isAuthenticated || !user) {
      console.log('[ProtectedRoute] redirecting to /login');
      router.replace('/login');
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      const dashboardPath = user.role ? `/${user.role}` : '/login';
      console.log('[ProtectedRoute] redirecting to role path', dashboardPath);
      router.replace(dashboardPath);
      return;
    }
  }, [isLoading, isAuthenticated, isAuthChecked, user, allowedRoles, router]);

  if (!isAuthChecked || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;