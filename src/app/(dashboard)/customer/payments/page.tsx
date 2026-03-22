'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { paymentAPI } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import StatsCard from '@/components/dashboard/StatsCard';
import { Card, Table, Badge, Pagination, Modal, Button } from '@/components/ui';
import {
  IndianRupee,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Download,
} from 'lucide-react';
import { Payment, Pagination as PaginationType, PaymentStats } from '@/types';

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [stats, setStats] = useState<PaymentStats>({});
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchPayments = useCallback(async (page = 1) => {
    try {
      setIsLoading(true);
      const response = await paymentAPI.getMyPayments({
        page,
        limit: 10,
        status: statusFilter || undefined,
      });
      setPayments(response.data.data.payments);
      setPagination(response.data.data.pagination);
      setStats(response.data.data.stats);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const getStatusBadge = (status: string) => {
    const config: Record<
      string,
      { variant: 'success' | 'warning' | 'danger' | 'secondary' | 'primary'; icon: React.ReactNode }
    > = {
      completed: { variant: 'success', icon: <CheckCircle className="w-3 h-3" /> },
      pending: { variant: 'warning', icon: <Clock className="w-3 h-3" /> },
      processing: { variant: 'primary', icon: <Clock className="w-3 h-3" /> },
      failed: { variant: 'danger', icon: <XCircle className="w-3 h-3" /> },
      cancelled: { variant: 'secondary', icon: <XCircle className="w-3 h-3" /> },
      refunded: { variant: 'secondary', icon: <IndianRupee className="w-3 h-3" /> },
    };

    const { variant, icon } = config[status] || { variant: 'secondary', icon: null };

    return (
      <Badge variant={variant} className="flex items-center gap-1">
        {icon}
        {status}
      </Badge>
    );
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
      key: 'project',
      label: 'Project',
      render: (payment: Payment) => {
        const project = typeof payment.project === 'object' ? payment.project : null;
        return project?.title || 'N/A';
      },
    },
    {
      key: 'type',
      label: 'Type',
      render: (payment: Payment) => (
        <span className="capitalize">{payment.type}</span>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (payment: Payment) => (
        <span className="font-semibold">{formatCurrency(payment.amount)}</span>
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
      label: '',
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
        </div>
      ),
    },
  ];

  

  

  return (
    <ProtectedRoute allowedRoles={['customer']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
            <p className="text-gray-500 mt-1">
              View all your investment payments and transactions
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatsCard
              title="Total Invested"
              value={formatCurrency(stats?.completed?.totalAmount || 0)}
              icon={<IndianRupee className="w-6 h-6" />}
            />
            <StatsCard
              title="Completed Payments"
              value={stats?.completed?.count || 0}
              icon={<CheckCircle className="w-6 h-6" />}
            />
            <StatsCard
              title="Pending Payments"
              value={stats?.pending?.count || 0}
              icon={<Clock className="w-6 h-6" />}
            />
            <StatsCard
              title="Pending Amount"
              value={formatCurrency(stats?.pending?.totalAmount || 0)}
              icon={<IndianRupee className="w-6 h-6" />}
            />
          </div>

          {/* Filters */}
          <Card padding="md">
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex-1">
                <p className="text-sm text-gray-500">
                  Showing {payments.length} of {pagination.total} payments
                </p>
              </div>
              <select
                className="input w-full sm:w-48"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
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
            <div className="space-y-6">
              {/* Status Banner */}
              <div
                className={`p-4 rounded-lg ${
                  selectedPayment.status === 'completed'
                    ? 'bg-success-50'
                    : selectedPayment.status === 'pending'
                    ? 'bg-warning-50'
                    : selectedPayment.status === 'failed'
                    ? 'bg-danger-50'
                    : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Payment Status</p>
                    <p className="text-lg font-semibold capitalize">
                      {selectedPayment.status}
                    </p>
                  </div>
                  {getStatusBadge(selectedPayment.status)}
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Reference</p>
                  <p className="font-mono font-medium">
                    {selectedPayment.reference}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Amount</p>
                  <p className="text-xl font-bold text-primary-600">
                    {formatCurrency(selectedPayment.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Type</p>
                  <p className="font-medium capitalize">{selectedPayment.type}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Payment Method</p>
                  <p className="font-medium capitalize">
                    {selectedPayment.paymentMethod.replace('_', ' ')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium">
                    {formatDate(selectedPayment.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Project</p>
                  <p className="font-medium">
                    {typeof selectedPayment.project === 'object'
                      ? selectedPayment.project.title
                      : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Description */}
              {selectedPayment.description && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Description</p>
                  <p className="text-gray-700">{selectedPayment.description}</p>
                </div>
              )}

              {/* Failure Reason */}
              {selectedPayment.status === 'failed' &&
                selectedPayment.failureReason && (
                  <div className="p-4 bg-danger-50 rounded-lg">
                    <p className="text-sm text-danger-800">
                      <strong>Failure Reason:</strong>{' '}
                      {selectedPayment.failureReason}
                    </p>
                  </div>
                )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                
                <Button
                  variant="secondary"
                  onClick={() => {
                    setIsDetailModalOpen(false);
                    setSelectedPayment(null);
                  }}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </DashboardLayout>
    </ProtectedRoute>
  );
}