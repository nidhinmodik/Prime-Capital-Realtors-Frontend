'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import {
  Building2,
  LayoutDashboard,
  Users,
  Briefcase,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Bell,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: ('admin' | 'staff' | 'customer')[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '',
    icon: LayoutDashboard,
    roles: ['admin', 'staff', 'customer'],
  },
  {
    label: 'Staff',
    href: '/staff-list',
    icon: Users,
    roles: ['admin'],
  },
  {
    label: 'Customers',
    href: '/customers',
    icon: Users,
    roles: ['admin'],
  },
  {
    label: 'Customers',
    href: '/customer',
    icon: Users,
    roles: ['staff'],
  },
  {
    label: 'Projects',
    href: '/projects',
    icon: Briefcase,
    roles: ['admin', 'customer'],
  },
  {
    label: 'Payments',
    href: '/payments',
    icon: CreditCard,
    roles: ['admin', 'staff', 'customer'],
  },
  {
    label: 'Profile',
    href: '/profile',
    icon: Settings,
    roles: ['admin', 'staff', 'customer'],
  },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  console.log('[DashboardLayout] render', { userRole: user?.role, pathname });

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const getBasePath = () => {
    if (!user) return '';
    return `/${user.role}`;
  };

  const filteredNavItems = navItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  const isActiveLink = (href: string) => {
    const fullPath = `${getBasePath()}${href}`;
    if (href === '') {
      return pathname === getBasePath() || pathname === `${getBasePath()}/`;
    }
    return pathname.startsWith(fullPath);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 lg:transform-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-blue-300">
          <Link href={getBasePath()} className="flex items-center gap-2">
              <img src="/images/logo.png" alt="RealEstate Logo" className="px-4 py-4 mx-auto h-auto w-30" />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 text-blue-600 hover:bg-secondary-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = isActiveLink(item.href);

            return (
              <Link
                key={item.href}
                href={`${getBasePath()}${item.href}`}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-blue-400 text-white shadow-md'
                    : 'text-black hover:bg-blue-400 hover:text-white hover:shadow-sm'
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Info at Bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-blue-200 bg-blue-50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-black font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name}
              </p>
              <p className="text-xs text-blue-600 capitalize font-medium">{user?.role}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-black  hover:bg-red-400 hover:text-white hover:shadow-sm"
            leftIcon={<LogOut className="w-4 h-4" />}
            onClick={handleLogout}
          >
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between h-full px-4 lg:px-8">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-blue-600 hover:bg-secondary-400 hover:text-white rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Page Title - Hidden on mobile */}
            <div className="hidden lg:block">
              <h1 className="text-lg font-semibold text-blue-400">
                {user?.role === 'admin' && 'Admin Dashboard'}
                {user?.role === 'staff' && 'Staff Dashboard'}
                {user?.role === 'customer' && 'Customer Dashboard'}
              </h1>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <button className="relative p-2 text-black hover:bg-secondary-400 hover:text-blue-600 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full" />
              </button>

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-2 hover:bg-secondary-400 hover:text-white rounded-lg transition-colors"
                >
                  <div className="w-8 h-8 bg-black hover:bg-blue-400 hover:text-white hover:shadow-sm rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <ChevronDown className="w-4 h-4 text-blue-600" />
                </button>

                {profileDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-blue-200 z-50">
                      <div className="p-4 border-b border-blue-100 bg-blue-50">
                        <p className="text-sm font-medium text-gray-900">
                          {user?.name}
                        </p>
                        <p className="text-sm text-black">{user?.email}</p>
                      </div>
                      <div className="p-2">
                        <Link
                          href={`${getBasePath()}/profile`}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-black hover:bg-blue-400 hover:text-white rounded-lg transition-colors"
                          onClick={() => setProfileDropdownOpen(false)}
                        >
                          <Settings className="w-4 h-4" />
                          Profile Settings
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-400 rounded-lg w-full"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;