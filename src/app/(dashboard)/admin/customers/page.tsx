'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { userAPI } from '@/lib/api';
import { formatDate, formatRelativeTime, formatCurrency, debounce } from '@/lib/utils';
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
} from '@/components/ui';
import {
  Search,
  Trash2,
  Eye,
  AlertTriangle,
  IndianRupee,
} from 'lucide-react';
import { User, Pagination as PaginationType } from '@/types';

interface CustomerWithPayments extends User {
  paymentSummary: {
    totalAmount: number;
    count: number;
  };
  createdBy?: {
    _id: string;
    name: string;
    email: string;
  };
}

type CustomerTableColumn = {
  key: string;
  label: string;
  sortable?: boolean;
  className?: string;
  hiddenOn?: 'mobile' | 'tablet' | 'desktop' | 'mobile-tablet';
  render?: (item: CustomerWithPayments, index: number) => React.ReactNode;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerWithPayments[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCustomers = useCallback(async (page = 1, search = '') => {
    try {
      setIsLoading(true);
      const response = await userAPI.getCustomers({
        page,
        limit: 10,
        search,
      });
      setCustomers(response.data.data.customers);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const debouncedSearch = useCallback(
    debounce((query: string) => {
      fetchCustomers(1, query);
    }, 500),
    [fetchCustomers]
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    debouncedSearch(e.target.value);
  };

  const handleDeleteCustomer = async () => {
    if (!selectedCustomer) return;

    try {
      setIsSubmitting(true);
      await userAPI.deleteUser(selectedCustomer._id);
      setIsDeleteModalOpen(false);
      setSelectedCustomer(null);
      fetchCustomers(pagination.page, searchQuery);
    } catch (error: any) {
      console.error('Error deleting customer:', error);
      alert(error.response?.data?.message || 'Failed to delete customer');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: CustomerTableColumn[] = [
    {
      key: 'name',
      label: 'Customer',
      render: (customer: CustomerWithPayments) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold gap-3">
              {customer.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{customer.name}</p>
            <p className="text-sm text-gray-500">{customer.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      hiddenOn: 'mobile-tablet',
      render: (customer: CustomerWithPayments) => customer.phone || 'N/A',
    },
    {
      key: 'paymentSummary',
      label: 'Total Invested',
      hiddenOn: 'mobile',
      render: (customer: CustomerWithPayments) => (
        <div className="flex items-center gap-2">
          <IndianRupee className="w-4 h-4 text-green-600" />
          <span className="font-medium">
            {formatCurrency(customer.paymentSummary?.totalAmount || 0)}
          </span>
        </div>
      ),
    },
    {
      key: 'paymentCount',
      label: 'Payments',
      hiddenOn: 'mobile',
      render: (customer: CustomerWithPayments) => (
        <Badge variant="secondary">
          {customer.paymentSummary?.count || 0} payments
        </Badge>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (customer: CustomerWithPayments) => (
        <Badge className={customer.isActive ? 'text-green-400' : 'text-red-400'}>
          {customer.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'createdBy',
      label: 'Added By',
      hiddenOn: 'mobile-tablet',
      render: (customer: CustomerWithPayments) => (
        <div>
          <p className="font-medium text-gray-900">
            {customer.createdBy?.name || 'N/A'}
          </p>
          <p className="text-sm text-gray-500">{customer.createdBy?.email || ''}</p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined',
      hiddenOn: 'mobile',
      render: (customer: CustomerWithPayments) => formatDate(customer.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (customer: CustomerWithPayments) => (
        <div className="flex items-center gap-2">
          <Link href={`/admin/customers/${customer._id}`}>
            <Button variant="ghost"
             className='text-blue-400 hover:bg-blue-100'
              size="sm">
              <Eye className="w-4 h-4 " />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:bg-red-100"
            onClick={() => {
              setSelectedCustomer(customer);
              setIsDeleteModalOpen(true);
            }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
            <p className="text-gray-500 mt-1">
              Manage your customers and view their investment history
            </p>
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

          {/* Customers Table */}
          <Card>
            <Card.Body className="p-0">
              <Table
                columns={columns}
                data={customers}
                keyExtractor={(customer) => customer._id}
                isLoading={isLoading}
                emptyMessage="No customers found"
              />
            </Card.Body>
            {pagination.pages > 1 && (
              <Card.Footer>
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  onPageChange={(page) => fetchCustomers(page, searchQuery)}
                />
              </Card.Footer>
            )}
          </Card>
        </div>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setSelectedCustomer(null);
          }}
          title="Delete Customer"
          size="sm"
        >
          <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-danger-100 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-danger-600" />
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-semibold">{selectedCustomer?.name}</span>?
              This will also delete all their payment records. This action
              cannot be undone.
            </p>
            <div className="flex justify-center gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setSelectedCustomer(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDeleteCustomer}
                isLoading={isSubmitting}
              >
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      </DashboardLayout>
    </ProtectedRoute>
  );
}