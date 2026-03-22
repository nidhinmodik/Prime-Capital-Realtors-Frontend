'use client';

import React, { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import {
  Card,
  Table,
  Button,
  Input,
  Modal,
  Badge,
} from '@/components/ui';
import {
  Search,
  Plus,
  Trash2,
  Mail,
  User as UserIcon,
  Lock,
  PhoneCall,
  MapPin,
  Edit,
} from 'lucide-react';

interface Customer {
  _id: string;
  name: string;
  email: string;
  address: string;
  phone: string;
  createdAt: string;
}

export default function StaffCustomerPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  // 1. Wrap the function in useCallback
const fetchCustomers = useCallback(async () => {
  try {
    setIsLoading(true); // Assuming you have an isLoading state
    const response = await api.get("/users/customers");
    // Ensure you are accessing the correct path in your specific API response
    setCustomers(response.data.data.customers); 
  } catch (error) {
    console.error("Failed to fetch customers:", error);
  } finally {
    setIsLoading(false);
  }
}, []); // Empty dependency array means this function is created only once

// 2. The effect now has a stable reference to watch
useEffect(() => {
  fetchCustomers();
}, [fetchCustomers]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddClick = () => {
    setIsEditMode(false);
    setSelectedCustomer(null);
    setFormData({
      name: '',
      email: '',
      address: '',
      phone: '',
      password: '',
      confirmPassword: '',
    });
    setIsModalOpen(true);
  };

  const handleEditClick = (customer: Customer) => {
    setIsEditMode(true);
    setSelectedCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      address: customer.address,
      phone: customer.phone,
      password: '',
      confirmPassword: '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditMode && formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = { ...formData };
      
      if (isEditMode && selectedCustomer) {
        await api.put(`/users/${selectedCustomer._id}`, payload);
      } else {
        await api.post('/users/customers', payload);
      }
      
      fetchCustomers();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to save customer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (customerId: string) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await api.delete(`/users/${customerId}`);
        fetchCustomers();
      } catch (error) {
        console.error('Failed to delete customer:', error);
      }
    }
  };

  // Filtered data for the search bar
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      render: (row: Customer) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 font-semibold">
              {row.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{row.name}</p>
            <p className="text-sm text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Contact',
      render: (row: Customer) => (
        <div className="text-sm">
          <p className="text-gray-900">{row.phone}</p>
          <p className="text-gray-500 text-xs">{row.address}</p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (row: Customer) => (
        <span className="text-sm text-gray-600">
          {row.createdAt ? formatDate(row.createdAt) : 'N/A'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: Customer) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleEditClick(row)}>
            <Edit className="w-4 h-4 text-gray-600" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger-600 hover:bg-danger-50"
            onClick={() => handleDelete(row._id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
            <p className="text-gray-500 mt-1">Manage your customer database and info</p>
          </div>
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={handleAddClick}>
            Add Customer
          </Button>
        </div>

        {/* Filters */}
        <Card padding="md">
          <div className="flex-1">
            <Input
              placeholder="Search customers..."
              leftIcon={<Search className="w-5 h-5" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </Card>

        {/* Table */}
        <Card>
          <Card.Body className="p-0">
            <Table
              columns={columns}
              data={filteredCustomers}
              keyExtractor={(item) => item._id}
              isLoading={isLoading}
              emptyMessage="No customers found"
            />
          </Card.Body>
        </Card>

        {/* Form Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={isEditMode ? 'Edit Customer' : 'Add New Customer'}
          size="md"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              name="name"
              placeholder="Enter name"
              leftIcon={<UserIcon className="w-5 h-5" />}
              value={formData.name}
              onChange={handleInputChange}
              required
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="Enter email"
              leftIcon={<Mail className="w-5 h-5" />}
              value={formData.email}
              onChange={handleInputChange}
              required
            />
            <Input
              label="Phone Number"
              name="phone"
              placeholder="Enter phone"
              leftIcon={<PhoneCall className="w-5 h-5" />}
              value={formData.phone}
              onChange={handleInputChange}
              required
            />
            <Input
              label="Address"
              name="address"
              placeholder="Enter address"
              leftIcon={<MapPin className="w-5 h-5" />}
              value={formData.address}
              onChange={handleInputChange}
              required
            />
            
            {!isEditMode && (
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="Password"
                  leftIcon={<Lock className="w-5 h-5" />}
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  label="Confirm"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm"
                  leftIcon={<Lock className="w-5 h-5" />}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required
                />
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                {isEditMode ? 'Update Customer' : 'Save Customer'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}