'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { paymentAPI } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import StatsCard from '@/components/dashboard/StatsCard';
import {
  Card,
  Table,
  Button,
  Input,
  Badge,
  Pagination,
  Modal,
} from '@/components/ui';
import {
  Search,
  Filter,
  IndianRupee,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
} from 'lucide-react';
import { Payment, Pagination as PaginationType } from '@/types';

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [stats, setStats] = useState<any>(null);
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    search: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPayments = useCallback(async (page = 1) => {
    try {
      setIsLoading(true);
      const response = await paymentAPI.getAllPayments({
        page,
        limit: 10,
        ...filters,
      });
      setPayments(response.data.data.payments);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const fetchStats = async () => {
    try {
      const response = await paymentAPI.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching payment stats:', error);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchStats();
  }, [fetchPayments]);

  const handleUpdateStatus = async (status: string) => {
    if (!selectedPayment) return;

    try {
      setIsSubmitting(true);
      await paymentAPI.updatePaymentStatus(selectedPayment._id, { status });
      setIsStatusModalOpen(false);
      setSelectedPayment(null);
      fetchPayments(pagination.page);
      fetchStats();
    } catch (error: any) {
      console.error('Error updating payment status:', error);
      alert(error.response?.data?.message || 'Failed to update payment status');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'success' | 'warning' | 'danger' | 'secondary' | 'primary'> = {
      completed: 'success',
      pending: 'warning',
      processing: 'primary',
      failed: 'danger',
      cancelled: 'secondary',
      refunded: 'secondary',
    };
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const columns = [
    {
      key: 'reference',
      label: 'Reference',
      render: (payment: Payment) => (
        <span className="font-mono text-sm">{payment.reference}</span>
      ),
    },
    {
      key: 'user',
      label: 'Customer',
      render: (payment: Payment) => {
        const user = typeof payment.user === 'object' ? payment.user : null;
        return user ? (
          <div>
            <p className="font-medium text-gray-900">{user.name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        ) : (
          'N/A'
        );
      },
    },
    {
      key: 'project',
      label: 'Project',
      render: (payment: Payment) => {
        const project = typeof payment.project === 'object' ? payment.project : null;
        return project?.title || 'N/A';
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (payment: Payment) => (
        <span className="font-semibold text-gray-900">
          {formatCurrency(payment.amount)}
        </span>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (payment: Payment) => (
        <Badge variant="secondary">{payment.type}</Badge>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (payment: Payment) => getStatusBadge(payment.status),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (payment: Payment) => formatDate(payment.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (payment: Payment) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedPayment(payment);
              setIsDetailModalOpen(true);
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {payment.status === 'pending' && (
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-600"
              onClick={() => {
                setSelectedPayment(payment);
                setIsStatusModalOpen(true);
              }}
            >
              Update
            </Button>
          )}
        </div>
      ),
    },
  ];

  // Calculate stats from response
  const completedStats = stats?.overallStats?.find((s: any) => s._id === 'completed');
  const pendingStats = stats?.overallStats?.find((s: any) => s._id === 'pending');
  const failedStats = stats?.overallStats?.find((s: any) => s._id === 'failed');

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Payment Management
            </h1>
            <p className="text-gray-500 mt-1">
              View and manage all customer payments
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatsCard
              title="Total Collected"
              value={formatCurrency(completedStats?.totalAmount || 0)}
              icon={<IndianRupee className="w-6 h-6" />}
            />
            <StatsCard
              title="Completed"
              value={completedStats?.count || 0}
              icon={<CheckCircle className="w-6 h-6" />}
            />
            <StatsCard
              title="Pending"
              value={pendingStats?.count || 0}
              icon={<Clock className="w-6 h-6" />}
            />
            <StatsCard
              title="Failed"
              value={failedStats?.count || 0}
              icon={<XCircle className="w-6 h-6" />}
            />
          </div>

          {/* Filters */}
          <Card padding="md">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search by reference..."
                  leftIcon={<Search className="w-5 h-5" />}
                  value={filters.search}
                  onChange={(e) =>
                    setFilters({ ...filters, search: e.target.value })
                  }
                />
              </div>
              <select
                className="input w-full sm:w-40"
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <select
                className="input w-full sm:w-40"
                value={filters.type}
                onChange={(e) =>
                  setFilters({ ...filters, type: e.target.value })
                }
              >
                <option value="">All Types</option>
                <option value="investment">Investment</option>
                <option value="installment">Installment</option>
                <option value="refund">Refund</option>
                <option value="dividend">Dividend</option>
              </select>
              <Button onClick={() => fetchPayments(1)}>
                <Filter className="w-4 h-4 mr-2" />
                Apply
              </Button>
            </div>
          </Card>

          {/* Payments Table */}
          <Card>
            <Card.Body className="p-0">
              <Table
                columns={columns}
                data={payments}
                keyExtractor={(payment) => payment._id}
                isLoading={isLoading}
                emptyMessage="No payments found"
              />
            </Card.Body>
            {pagination.pages > 1 && (
              <Card.Footer>
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  onPageChange={fetchPayments}
                />
              </Card.Footer>
            )}
          </Card>
        </div>

        {/* Payment Detail Modal */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedPayment(null);
          }}
          title="Payment Details"
          size="md"
        >
          {selectedPayment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Reference</p>
                  <p className="font-mono font-medium">
                    {selectedPayment.reference}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  {getStatusBadge(selectedPayment.status)}
                </div>
                <div>
                  <p className="text-sm text-gray-500">Amount</p>
                  <p className="font-semibold text-lg">
                    {formatCurrency(selectedPayment.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Type</p>
                  <p className="capitalize">{selectedPayment.type}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Payment Method</p>
                  <p className="capitalize">
                    {selectedPayment.paymentMethod.replace('_', ' ')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p>{formatDate(selectedPayment.createdAt)}</p>
                </div>
              </div>
              {selectedPayment.description && (
                <div>
                  <p className="text-sm text-gray-500">Description</p>
                  <p>{selectedPayment.description}</p>
                </div>
              )}
            </div>
          )}
        </Modal>

        {/* Update Status Modal */}
        <Modal
          isOpen={isStatusModalOpen}
          onClose={() => {
            setIsStatusModalOpen(false);
            setSelectedPayment(null);
          }}
          title="Update Payment Status"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Update the status for payment{' '}
              <span className="font-mono font-medium">
                {selectedPayment?.reference}
              </span>
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => handleUpdateStatus('processing')}
                isLoading={isSubmitting}
              >
                Processing
              </Button>
              <Button
                className="bg-success-500 hover:bg-success-600"
                onClick={() => handleUpdateStatus('completed')}
                isLoading={isSubmitting}
              >
                Complete
              </Button>
              <Button
                variant="danger"
                onClick={() => handleUpdateStatus('failed')}
                isLoading={isSubmitting}
              >
                Failed
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleUpdateStatus('cancelled')}
                isLoading={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      </DashboardLayout>
    </ProtectedRoute>
  );
}