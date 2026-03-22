'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { projectAPI, paymentAPI } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import StatsCard from '@/components/dashboard/StatsCard';
import { Card, Button, Badge, Modal } from '@/components/ui';
import {
    IndianRupee,
    Briefcase,
    TrendingUp,
    ArrowRight,
    Building,
    X,
} from 'lucide-react';
import { Project, Payment, PaymentStats } from '@/types';

export default function CustomerDashboard() {
    const router = useRouter();
    const { user, isAuthenticated, isLoading: authLoading, isAuthChecked, isHydrated } = useAuthStore();
    const [projects, setProjects] = useState<Project[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [stats, setStats] = useState<PaymentStats>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isPayModalOpen, setIsPayModalOpen] = useState(false);

    useEffect(() => {
        console.log('[CustomerPage] auth state', {
            user,
            isAuthenticated,
            authLoading,
            isAuthChecked,
            isHydrated,
        });
        console.log('[CustomerPage] mounting and fetching dashboard data');
        fetchDashboardData();
    }, [user, isAuthenticated, authLoading, isAuthChecked, isHydrated]);

    const fetchDashboardData = async () => {
        try {
            setIsLoading(true);
            const [projectsRes, paymentsRes] = await Promise.all([
                projectAPI.getProjects({ limit: 4, status: 'ongoing' }),
                paymentAPI.getMyPayments({ limit: 5 }),
            ]);
            setProjects(projectsRes.data.data.projects);
            setPayments(paymentsRes.data.data.payments);
            setStats(paymentsRes.data.data.stats);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ProtectedRoute allowedRoles={['customer']}>
            <DashboardLayout>
                <div className="space-y-8">
                    {/* Page Header */}
                    <div>
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Welcome Back!</h1>
                            <p className="text-gray-500 mt-1">Track your investments and explore new opportunities</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="primary"
                                onClick={() => setIsPayModalOpen(true)}
                            >
                                Pay
                            </Button>
                        </div>
                    </div>
                </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <StatsCard
                            title="Total Invested"
                            value={formatCurrency(stats?.completed?.totalAmount || 0)}
                            icon={<IndianRupee className="w-6 h-6" />}
                        />
                        <StatsCard
                            title="Active Investments"
                            value={stats?.completed?.count || 0}
                            icon={<Briefcase className="w-6 h-6" />}
                        />
                        <StatsCard
                            title="Pending Payments"
                            value={stats?.pending?.count || 0}
                            icon={<TrendingUp className="w-6 h-6" />}
                        />
                    </div>

                    {/* Projects Section */}
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold text-gray-900">
                                Ongoing Projects
                            </h2>
                            <Link href="/customer/projects">
                                <Button variant="ghost" rightIcon={<ArrowRight className="w-4 h-4" />}>
                                    View All
                                </Button>
                            </Link>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="card animate-pulse">
                                        <div className="h-40 bg-gray-200 rounded-t-xl" />
                                        <div className="p-4 space-y-3">
                                            <div className="h-4 bg-gray-200 rounded w-3/4" />
                                            <div className="h-3 bg-gray-200 rounded w-1/2" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : projects.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {projects.map((project) => (
                                    <Link
                                        key={project._id}
                                        href={`/customer/projects/${project._id}`}
                                    >
                                        <Card className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
                                            <div className="h-40 bg-gray-100 relative">
                                                {project.primaryImage ? (
                                                    <img
                                                        src={project.primaryImage}
                                                        alt={project.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Building className="w-12 h-12 text-gray-300" />
                                                    </div>
                                                )}
                                                <Badge
                                                    variant="success"
                                                    className="absolute top-3 right-3"
                                                >
                                                    {project.status}
                                                </Badge>
                                            </div>
                                            <Card.Body>
                                                <h3 className="font-semibold text-gray-900 mb-1 truncate">
                                                    {project.title}
                                                </h3>
                                                <p className="text-sm text-gray-500 mb-3">
                                                    {project.location.city}, {project.location.state}
                                                </p>
                                            </Card.Body>
                                        </Card>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <Card padding="lg" className="text-center">
                                <Building className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No ongoing projects available</p>
                                <Link href="/customer/projects">
                                    <Button variant="primary" className="mt-4">
                                        Browse All Projects
                                    </Button>
                                </Link>
                            </Card>
                        )}
                    </div>

                    {/* Recent Payments Section */}
                    <Card>
                        <Card.Header
                            action={
                                <Link href="/customer/payments">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        rightIcon={<ArrowRight className="w-4 h-4" />}
                                    >
                                        View All
                                    </Button>
                                </Link>
                            }
                        >
                            <h2 className="text-lg font-semibold text-gray-900">
                                Recent Payments
                            </h2>
                        </Card.Header>
                        <Card.Body className="p-0">
                            {payments.length > 0 ? (
                                <div className="divide-y divide-gray-100">
                                    {payments.map((payment) => (
                                        <div
                                            key={payment._id}
                                            className="flex items-center justify-between px-6 py-4 hover:bg-gray-50"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div
                                                    className={`w-10 h-10 rounded-full flex items-center justify-center ${payment.status === 'completed'
                                                            ? 'bg-success-100'
                                                            : payment.status === 'pending'
                                                                ? 'bg-warning-100'
                                                                : 'bg-gray-100'
                                                        }`}
                                                >
                                                    <IndianRupee
                                                        className={`w-5 h-5 ${payment.status === 'completed'
                                                                ? 'text-success-600'
                                                                : payment.status === 'pending'
                                                                    ? 'text-warning-600'
                                                                    : 'text-gray-600'
                                                            }`}
                                                    />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">
                                                        {typeof payment.project === 'object'
                                                            ? payment.project.title
                                                            : 'Investment Payment'}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {formatDate(payment.createdAt)} • {payment.reference}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-gray-900">
                                                    {formatCurrency(payment.amount)}
                                                </p>
                                                <Badge
                                                    variant={
                                                        payment.status === 'completed'
                                                            ? 'success'
                                                            : payment.status === 'pending'
                                                                ? 'warning'
                                                                : 'secondary'
                                                    }
                                                    size="sm"
                                                >
                                                    {payment.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-12 text-center">
                                    <IndianRupee className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500">No payment history yet</p>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </div>

                {/* Payment Instructions Modal */}
                <Modal
                    isOpen={isPayModalOpen}
                    onClose={() => setIsPayModalOpen(false)}
                    title="Payment Instructions"
                    size="lg"
                >
                    <div className="space-y-4">
                        <img
                            src="/images/payment.jpg"
                            alt="Payment Instructions"
                            className="w-full h-auto rounded-lg object-cover"
                        />
                        <Link href="upi://pay?pa=vyapar.170085439219@hdfcbank&pn=Merchant&cu=INR" className="inline-block bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg"
                            target="_blank" rel="noopener noreferrer">
                            Pay with UPI
                        </Link>
                        <p className="text-sm text-gray-600">
                            Follow the instructions above to complete your payment.
                        </p>
                    </div>
                </Modal>
            </DashboardLayout>
        </ProtectedRoute>
    );
}