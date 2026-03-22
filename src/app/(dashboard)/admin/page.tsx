'use client';

import React, { useEffect, useState } from 'react';
import { userAPI, projectAPI, paymentAPI } from '@/lib/api';
import { formatCurrency, formatNumber } from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import StatsCard from '@/components/dashboard/StatsCard';
import { Card, Table, Badge } from '@/components/ui';
import {
  Users,
  Briefcase,
  IndianRupee,
  TrendingUp,
  UserCheck,
  Building,
} from 'lucide-react';
import { DashboardStats, User, Payment } from '@/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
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
      setRecentUsers(statsRes.data.data.recentUsers);
      setRecentPayments(paymentsRes.data.data.payments);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const userColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (user: User) => (
        <Badge
          variant={
            user.role === 'admin'
              ? 'danger'
              : user.role === 'staff'
              ? 'primary'
              : 'secondary'
          }
        >
          {user.role}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (user: User) =>
        new Date(user.createdAt).toLocaleDateString(),
    },
  ];

  const paymentColumns = [
    {
      key: 'reference',
      label: 'Reference',
    },
    {
      key: 'user',
      label: 'Customer',
      render: (payment: Payment) =>
        typeof payment.user === 'object' ? payment.user.name : 'N/A',
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (payment: Payment) => formatCurrency(payment.amount),
    },
    {
      key: 'status',
      label: 'Status',
      render: (payment: Payment) => (
        <Badge
          variant={
            payment.status === 'completed'
              ? 'success'
              : payment.status === 'pending'
              ? 'warning'
              : payment.status === 'failed'
              ? 'danger'
              : 'secondary'
          }
        >
          {payment.status}
        </Badge>
      ),
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardLayout>
        <div className="space-y-8">
          {/* Page Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="text-gray-500 mt-1">
              Overview of your real estate investment platform
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Total Users"
              value={formatNumber(stats?.totalUsers || 0)}
              icon={<Users className="w-6 h-6" />}
              trend={{ value: 12, isPositive: true }}
            />
            <StatsCard
              title="Total Staff"
              value={formatNumber(stats?.totalStaff || 0)}
              icon={<UserCheck className="w-6 h-6" />}
            />
            <StatsCard
              title="Total Customers"
              value={formatNumber(stats?.totalCustomers || 0)}
              icon={<Users className="w-6 h-6" />}
              trend={{ value: 8, isPositive: true }}
            />
            {/* <StatsCard
              title="Total Revenue"
              value={formatCurrency(stats?.totalRevenue || 0)}
              icon={<IndianRupee className="w-6 h-6" />}
              trend={{ value: 15, isPositive: true }}
            /> */}
          </div>

          {/* Tables Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Users */}
            <Card>
              <Card.Header>
                <h2 className="text-lg font-semibold text-gray-900">
                  Recent Users
                </h2>
              </Card.Header>
              <Card.Body className="p-0">
                <Table
                  columns={userColumns}
                  data={recentUsers}
                  keyExtractor={(user) => user._id}
                  isLoading={isLoading}
                  emptyMessage="No recent users"
                />
              </Card.Body>
            </Card>

            {/* Recent Payments */}
            <Card className="overflow-hidden">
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
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}