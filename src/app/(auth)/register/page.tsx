'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/authStore';
import { Button, Input } from '@/components/ui';
import { User, Mail, Lock, Building2, PhoneCall } from 'lucide-react';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
        'Password must contain uppercase, lowercase, number, and special character'
      ),
    confirmPassword: z.string(),
    role: z.enum(['customer', 'staff']).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser, isLoading, error, clearError } = useAuthStore();
  const [showError, setShowError] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'customer',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      clearError();
      setShowError(false);
      console.log('[Register] Form data submitted:', data);

      const registerData = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        confirmPassword: data.confirmPassword,
        role: data.role,
      };

      console.log('[Register] Sending registration data:', registerData);
      await registerUser(registerData);

      console.log('[Register] Registration successful');
      const user = useAuthStore.getState().user;
      console.log('[Register] User from store:', user);

      if (user) {
        console.log('[Register] Redirecting to:', `/${user.role}`);
        router.push(`/${user.role}`);
      } else {
        console.log('[Register] No user found in store after registration');
      }
    } catch (err: any) {
      console.error('[Register] Registration error:', err);
      console.error('[Register] Error response:', err.response?.data);
      setShowError(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-blue-400 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-auto h-auto mb-4">
            <div className="flex items-center gap-2 h-auto w-auto">
              <Link href="/">
                <img src="/images/logo.png" alt="RealEstate Logo" className="px-2 py-2 mx-auto h-auto w-40" />
              </Link>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
          <p className="text-gray-600 mt-2">
            Join our Prime Capital Realtors
          </p>
        </div>

        {/* Registration Form */}
        <div className="bg-white rounded-2xl shadow-soft p-8 text-gray-600">
          {showError && error && (
            <div className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-lg">
              <p className="text-sm text-danger-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Full Name"
              type="text"
              placeholder="Enter your full name"
              leftIcon={<User className="w-5 h-5" />}
              error={errors.name?.message}
              {...register('name')}
              disabled
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="Enter your email"
              leftIcon={<Mail className="w-5 h-5" />}
              error={errors.email?.message}
              {...register('email')}
              disabled
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="Enter your phone number"
              leftIcon={<PhoneCall className="w-5 h-5" />}
              error={errors.phone?.message}
              {...register('phone')}
              disabled
            />

            <Input
              label="Password"
              type="password"
              placeholder="Create a strong password"
              leftIcon={<Lock className="w-5 h-5" />}
              error={errors.password?.message}
              helperText="At least 8 characters with uppercase, lowercase, number, and special character"
              {...register('password')}
              disabled
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="Confirm your password"
              leftIcon={<Lock className="w-5 h-5" />}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
              disabled
            />

            <div>
              <label className="label">Account Type</label>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
                  <input
                    type="radio"
                    value="customer"
                    className="w-4 h-4 text-blue-600"
                    {...register('role')}
                    disabled
                  />
                  <span className="ml-3 text-sm font-medium text-gray-700">
                    Customer
                  </span>
                </label>
                <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
                  <input
                    type="radio"
                    value="staff"
                    className="w-4 h-4 text-blue-600"
                    {...register('role')}
                    disabled
                  />
                  <span className="ml-3 text-sm font-medium text-gray-700">
                    Staff
                  </span>
                </label>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full  text-gray-100 hover:bg-blue-400 hover:text-black"
              size="lg"
              variant="primary"
              isLoading={isLoading}
              disabled
            >
              Create Account
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link
                href="/login"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-8">
          By creating an account, you agree to our{' '}
          <Link href="/terms" className="text-blue-600 hover:underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-blue-600 hover:underline">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  );
}