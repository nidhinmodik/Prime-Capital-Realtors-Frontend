'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/authStore';
import { Button, Input } from '@/components/ui';
import { Mail, Lock, Building2 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, error, clearError, user, isAuthenticated } = useAuthStore();
  const [showError, setShowError] = useState(false);

  const getRolePath = (role?: string) => {
    const normalizedRole = role?.trim().toLowerCase();
    if (normalizedRole === 'admin' || normalizedRole === 'staff' || normalizedRole === 'customer') {
      return normalizedRole;
    }
    return 'customer';
  };

  React.useEffect(() => {
    if (!isLoading && isAuthenticated && user?.role) {
      const path = getRolePath(user.role);
      router.replace(`/${path}`);
    }
  }, [isLoading, isAuthenticated, user, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      clearError();
      setShowError(false);

      const result = await login(data.email, data.password);
      console.log('Login result:', result);

      // Derive role from response, or from fresh store state
      const redirectRole =
        result?.user?.role ||
        useAuthStore.getState().user?.role ||
        'customer';

      console.log('[Login] redirectRole', redirectRole);

      await router.replace(`/${redirectRole}`);
    } catch (err: any) {
      console.error('Login error caught:', err);
      setShowError(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-gray-400 px-4">
      <div className="w-full max-w-md">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-auto h-auto">
            <div className="flex items-center gap-2 h-auto w-auto">
            <Link href="/">
            <img src="/images/logo.png" alt="RealEstate Logo" className="px-2 py-2 mx-auto h-auto w-40" />
            </Link>
          </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-600 mt-2">
            Sign in to your account to continue
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-soft p-8 text-gray-600">
          {showError && error && (
            <div className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-lg">
              <p className="text-sm text-danger-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="Enter your email"
              leftIcon={<Mail className="w-5 h-5" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              leftIcon={<Lock className="w-5 h-5" />}
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-gray-600 border-gray-300 rounded focus:ring-gray-500"
                />
                <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <Link
                href="/forgot-password"
                className="text-sm text-gray-600 hover:text-gray-700 font-medium"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full text-gray-100 hover:bg-gray-400 hover:text-white"
              size="lg"
              isLoading={isLoading}
            >
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link
                href="/register"
                className="text-gray-600 hover:text-gray-700 font-medium"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-8">
          © {new Date().getFullYear()} Prime Capital Realtors. All rights reserved.
        </p>
      </div>
    </div>
  );
}