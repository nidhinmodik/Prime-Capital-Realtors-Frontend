'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/authStore';
import { authAPI } from '@/lib/api';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, Button, Input } from '@/components/ui';
import { User, Mail, Phone, Lock, Save, Check } from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
        'Password must contain uppercase, lowercase, number, and special character'
      ),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Passwords do not match',
    path: ['confirmNewPassword'],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [isProfileSubmitting, setIsProfileSubmitting] = useState(false);
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      setIsProfileSubmitting(true);
      setProfileSuccess(false);
      const response = await authAPI.updateProfile(data);
      updateUser(response.data.data.user);
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      alert(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsProfileSubmitting(false);
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    try {
      setIsPasswordSubmitting(true);
      setPasswordSuccess(false);
      await authAPI.changePassword(data);
      setPasswordSuccess(true);
      resetPassword();
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (error: any) {
      console.error('Error changing password:', error);
      alert(error.response?.data?.message || 'Failed to change password');
    } finally {
      setIsPasswordSubmitting(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin', 'staff', 'customer']}>
      <DashboardLayout>
        <div className="space-y-6 max-w-2xl">
          {/* Page Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
            <p className="text-gray-500 mt-1">
              Manage your account settings and change password
            </p>
          </div>

          {/* Profile Information */}
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">
                Profile Information
              </h2>
            </Card.Header>
            <Card.Body>
              <form
                onSubmit={handleProfileSubmit(onProfileSubmit)}
                className="space-y-4"
              >
                <Input
                  label="Full Name"
                  placeholder="Enter your full name"
                  leftIcon={<User className="w-5 h-5" />}
                  error={profileErrors.name?.message}
                  {...registerProfile('name')}
                />
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="Enter your email"
                  leftIcon={<Mail className="w-5 h-5" />}
                  error={profileErrors.email?.message}
                  {...registerProfile('email')}
                />
                <Input
                  label="Phone Number"
                  placeholder="Enter your phone number"
                  leftIcon={<Phone className="w-5 h-5" />}
                  error={profileErrors.phone?.message}
                  {...registerProfile('phone')}
                />
                <div className="flex items-center gap-4">
                  <Button
                    type="submit"
                    isLoading={isProfileSubmitting}
                    leftIcon={
                      profileSuccess ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )
                    }
                  >
                    {profileSuccess ? 'Saved!' : 'Save Changes'}
                  </Button>
                  {profileSuccess && (
                    <span className="text-sm text-success-600">
                      Profile updated successfully
                    </span>
                  )}
                </div>
              </form>
            </Card.Body>
          </Card>

          {/* Change Password */}
          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">
                Change Password
              </h2>
            </Card.Header>
            <Card.Body>
              <form
                onSubmit={handlePasswordSubmit(onPasswordSubmit)}
                className="space-y-4"
              >
                <Input
                  label="Current Password"
                  type="password"
                  placeholder="Enter current password"
                  leftIcon={<Lock className="w-5 h-5" />}
                  error={passwordErrors.currentPassword?.message}
                  {...registerPassword('currentPassword')}
                />
                <Input
                  label="New Password"
                  type="password"
                  placeholder="Enter new password"
                  leftIcon={<Lock className="w-5 h-5" />}
                  error={passwordErrors.newPassword?.message}
                  {...registerPassword('newPassword')}
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  placeholder="Confirm new password"
                  leftIcon={<Lock className="w-5 h-5" />}
                  error={passwordErrors.confirmNewPassword?.message}
                  {...registerPassword('confirmNewPassword')}
                />
                <div className="flex items-center gap-4">
                  <Button
                    type="submit"
                    isLoading={isPasswordSubmitting}
                    leftIcon={
                      passwordSuccess ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )
                    }
                  >
                    {passwordSuccess ? 'Changed!' : 'Change Password'}
                  </Button>
                  {passwordSuccess && (
                    <span className="text-sm text-success-600">
                      Password changed successfully
                    </span>
                  )}
                </div>
              </form>
            </Card.Body>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}