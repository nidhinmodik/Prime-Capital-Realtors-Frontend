'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { userAPI, authAPI } from '@/lib/api';
import { formatDate, formatRelativeTime, debounce } from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import {
  Card,
  Table,
  Button,
  Input,
  Modal,
  Badge,
  Pagination,
  Toast,
} from '@/components/ui';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Search,
  Plus,
  Trash2,
  Mail,
  User as UserIcon,
  Lock,
  PhoneCall,
  AlertTriangle,
} from 'lucide-react';
import { User, Pagination as PaginationType } from '@/types';

type StaffTableColumn = {
  key: string;
  label: string;
  sortable?: boolean;
  className?: string;
  hiddenOn?: 'mobile' | 'tablet' | 'desktop' | 'mobile-tablet';
  render?: (item: User, index: number) => React.ReactNode;
};

const addStaffSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
        'Password must contain uppercase, lowercase, number, and special character'
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type AddStaffFormData = z.infer<typeof addStaffSchema>;

export default function StaffListPage() {
  const [staff, setStaff] = useState<User[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddStaffFormData>({
    resolver: zodResolver(addStaffSchema),
  });

  const fetchStaff = useCallback(async (page = 1, search = '') => {
    try {
      setIsLoading(true);
      const response = await userAPI.getStaff({
        page,
        limit: 10,
        search,
      });
      setStaff(response.data.data.staff);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Error fetching staff:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  // Debounced search
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      fetchStaff(1, query);
    }, 500),
    [fetchStaff]
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    debouncedSearch(e.target.value);
  };

  const handleAddStaff = async (data: AddStaffFormData) => {
    try {
      setIsSubmitting(true);
      await authAPI.registerStaff(data);
      setIsAddModalOpen(false);
      reset();
      setToastMessage(`✓ Staff member "${data.name}" has been added successfully!`);
      setShowToast(true);
      fetchStaff(pagination.page, searchQuery);
    } catch (error: any) {
      console.error('Error adding staff:', error);
      alert(error.response?.data?.message || 'Failed to add staff member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteStaff = async () => {
    if (!selectedStaff) return;

    try {
      setIsSubmitting(true);
      await userAPI.deleteUser(selectedStaff._id);
      setIsDeleteModalOpen(false);
      setSelectedStaff(null);
      fetchStaff(pagination.page, searchQuery);
    } catch (error: any) {
      console.error('Error deleting staff:', error);
      alert(error.response?.data?.message || 'Failed to delete staff member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: StaffTableColumn[] = [
    {
      key: 'name',
      label: 'Name',
      render: (user: User) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{user.name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      hiddenOn: 'mobile-tablet',
      render: (user: User) => user.phone || 'N/A',
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (user: User) => (
        <Badge variant={user.isActive ? 'success' : 'danger'}>
          {user.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'lastLogin',
      label: 'Last Login',
      hiddenOn: 'mobile',
      render: (user: User) =>
        user.lastLogin ? formatRelativeTime(user.lastLogin) : 'Never',
    },
    {
      key: 'createdAt',
      label: 'Joined',
      hiddenOn: 'mobile',
      render: (user: User) => formatDate(user.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (user: User) => (
        <Button
          variant="ghost"
          size="sm"
          className="text-danger-600 hover:bg-danger-50"
          onClick={() => {
            setSelectedStaff(user);
            setIsDeleteModalOpen(true);
          }}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      ),
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Staff Members</h1>
              <p className="text-gray-500 mt-1">
                Manage your staff members and their accounts
              </p>
            </div>
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsAddModalOpen(true)}
            >
              Add Staff
            </Button>
          </div>

          {/* Filters */}
          <Card padding="md">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search by name or email..."
                  leftIcon={<Search className="w-5 h-5" />}
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
              </div>
            </div>
          </Card>

          {/* Staff Table */}
          <Card>
            <Card.Body className="p-0">
              <Table
                columns={columns}
                data={staff}
                keyExtractor={(user) => user._id}
                isLoading={isLoading}
                emptyMessage="No staff members found"
              />
            </Card.Body>
            {pagination.pages > 1 && (
              <Card.Footer>
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  onPageChange={(page) => fetchStaff(page, searchQuery)}
                />
              </Card.Footer>
            )}
          </Card>
        </div>

        {/* Add Staff Modal */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => {
            setIsAddModalOpen(false);
            reset();
          }}
          title="Add Staff Member"
          size="md"
        >
          <form onSubmit={handleSubmit(handleAddStaff)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Enter full name"
              leftIcon={<UserIcon className="w-5 h-5" />}
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="Enter email address"
              leftIcon={<Mail className="w-5 h-5" />}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Phone Number"
              type="tel"
              placeholder="Enter your phone number"
              leftIcon={<PhoneCall className="w-5 h-5" />}
              error={errors.phone?.message}
              {...register('phone')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter password"
              leftIcon={<Lock className="w-5 h-5" />}
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Confirm password"
              leftIcon={<Lock className="w-5 h-5" />}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setIsAddModalOpen(false);
                  reset();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                Add Staff
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setSelectedStaff(null);
          }}
          title="Delete Staff Member"
          size="sm"
        >
          <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-danger-100 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-danger-600" />
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-semibold">{selectedStaff?.name}</span>? This
              action cannot be undone.
            </p>
            <div className="flex justify-center gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setSelectedStaff(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDeleteStaff}
                isLoading={isSubmitting}
              >
                Delete
              </Button>
            </div>
          </div>
        </Modal>

        {/* Success Toast */}
        <Toast
          isOpen={showToast}
          onClose={() => setShowToast(false)}
          message={toastMessage}
          type="success"
          autoClose={5000}
        />
      </DashboardLayout>
    </ProtectedRoute>
  );
}