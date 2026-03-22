'use client';

import React, { useEffect, useState } from 'react';
import { userAPI, paymentAPI } from '@/lib/api';
import { formatCurrency, formatNumber } from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import StatsCard from '@/components/dashboard/StatsCard';
import { Card, Table, Badge } from '@/components/ui';
import { Users, IndianRupee, CreditCard } from 'lucide-react';

export default function StaffDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [recentPayments, setRecentPayments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [statsRes, paymentsRes] = await Promise.all([
        userAPI.getDashboardStats(),
        paymentAPI.getAllPayments({ limit: 5 }),
      ]);
      setStats(statsRes.data.data.stats);
      setRecentPayments(paymentsRes.data.data.payments);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const paymentColumns = [
    {
      key: 'reference',
      label: 'Reference',
    },
    {
      key: 'user',
      label: 'Customer',
      render: (payment: any) =>
        typeof payment.user === 'object' ? payment.user.name : 'N/A',
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (payment: any) => formatCurrency(payment.amount),
    },
    {
      key: 'status',
      label: 'Status',
      render: (payment: any) => (
        <Badge
          variant={
            payment.status === 'completed'
              ? 'success'
              : payment.status === 'pending'
              ? 'warning'
              : 'secondary'
          }
        >
          {payment.status}
        </Badge>
      ),
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['staff']}>
      <DashboardLayout>
        <div className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Staff Dashboard</h1>
            <p className="text-gray-500 mt-1">
              Welcome back! Here's an overview of customer activities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatsCard
              title="Total Customers"
              value={formatNumber(stats?.totalCustomers || 0)}
              icon={<Users className="w-6 h-6" />}
            />
            <StatsCard
              title="Total Revenue"
              value={formatCurrency(stats?.totalRevenue || 0)}
              icon={<IndianRupee className="w-6 h-6" />}
            />
            <StatsCard
              title="Total Payments"
              value={formatNumber(stats?.totalPayments || 0)}
              icon={<CreditCard className="w-6 h-6" />}
            />
          </div>

          <Card>
            <Card.Header>
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Payments
              </h2>
            </Card.Header>
            <Card.Body className="p-0">
              <Table
                columns={paymentColumns}
                data={recentPayments}
                keyExtractor={(payment) => payment._id}
                isLoading={isLoading}
                emptyMessage="No recent payments"
              />
            </Card.Body>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}