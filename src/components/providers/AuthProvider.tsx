'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Loader2 } from 'lucide-react';

interface AuthProviderProps {
  children: React.ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isClient, setIsClient] = useState(false);
  const {
    fetchUser,
    isLoading,
    isAuthenticated,
    user,
    isHydrated,
    isAuthChecked,
    setHydrated,
    setAuthChecked,
  } = useAuthStore();

  useEffect(() => {
    // Mark as client-rendered so hooks are safe
    setIsClient(true);

    // If no persisted state is available soon, mark hydrated anyway
    if (!isHydrated) {
      const t = setTimeout(() => {
        setHydrated(true);
      }, 100);
      return () => clearTimeout(t);
    }
  }, [isHydrated, setHydrated]);

  useEffect(() => {
    if (!isHydrated) return;

    if (isAuthChecked) {
      return;
    }

    // If we already have a valid user in store, mark checks complete
    if (isAuthenticated && user) {
      console.log('[AuthProvider] Auth already initialized, marking checked');
      setAuthChecked(true);
      return;
    }

    const initAuth = async () => {
      try {
        console.log('[AuthProvider] Initializing authentication...');
        await fetchUser();
        console.log('[AuthProvider] Auth initialization completed');
      } catch (error) {
        console.error('[AuthProvider] Auth initialization error:', error);
      }
    };

    initAuth();
  }, [isHydrated, isAuthChecked, fetchUser, isAuthenticated, user, setAuthChecked]);

  // Show loading only during initial hydration and auth check
  if (!isClient || !isHydrated || !isAuthChecked || (isLoading && !isAuthenticated)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthProvider;