// User types
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'staff' | 'customer';
  phone?: string;
  address?: Address;
  avatar?: {
    url: string;
    publicId: string;
  };
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

// Project types
export interface Project {
  _id: string;
  title: string;
  description: string;
  shortDescription?: string;
  propertyType: 'residential' | 'commercial' | 'industrial' | 'land' | 'mixed-use';
  status: 'planning' | 'ongoing' | 'completed' | 'on-hold' | 'cancelled';
  location: ProjectLocation;
  pricing: ProjectPricing;
  timeline: ProjectTimeline;
  images: ProjectImage[];
  documents: ProjectDocument[];
  features: string[];
  amenities: string[];
  specifications: ProjectSpecifications;
  investors: ProjectInvestor[];
  createdBy: User | string;
  isPublished: boolean;
  isFeatured: boolean;
  primaryImage?: string;
  totalInvested?: number;
  investmentProgress?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectLocation {
  address: string;
  city: string;
  state: string;
  zipCode?: string;
  country: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface ProjectPricing {
  totalValue: number;
  minimumInvestment: number;
  expectedROI?: number;
  currency: string;
}

export interface ProjectTimeline {
  startDate: string;
  expectedCompletionDate?: string;
  actualCompletionDate?: string;
}

export interface ProjectImage {
  _id: string;
  url: string;
  publicId?: string;
  caption?: string;
  isPrimary: boolean;
}

export interface ProjectDocument {
  _id: string;
  name: string;
  url: string;
  publicId?: string;
  type: 'brochure' | 'floor-plan' | 'legal' | 'financial' | 'other';
  uploadedAt: string;
}

export interface ProjectSpecifications {
  totalArea?: number;
  numberOfUnits?: number;
  parkingSpaces?: number;
  floors?: number;
}

export interface ProjectInvestor {
  user: User | string;
  investmentAmount: number;
  investmentDate: string;
  sharePercentage?: number;
}

// Payment types
export interface Payment {
  _id: string;
  user: User | string;
  project: Project | string;
  amount: number;
  currency: string;
  type: 'investment' | 'installment' | 'refund' | 'dividend' | 'other';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  paymentMethod: 'credit_card' | 'debit_card' | 'bank_transfer' | 'wire_transfer' | 'check' | 'cash' | 'other';
  transactionId?: string;
  reference: string;
  description?: string;
  metadata?: PaymentMetadata;
  
  installmentDetails?: InstallmentDetails;
  processedBy?: User | string;
  processedAt?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentMetadata {
  bankName?: string;
  accountLast4?: string;
  cardBrand?: string;
  receiptUrl?: string;
  notes?: string;
}

export interface InstallmentDetails {
  installmentNumber?: number;
  totalInstallments?: number;
  dueDate?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// Auth types
export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role?: 'staff' | 'customer';
  phone?: string;
}

// Dashboard Stats types
export interface DashboardStats {
  totalUsers: number;
  totalStaff: number;
  totalCustomers: number;
  activeUsers: number;
  totalRevenue: number;
  totalPayments: number;
}

export interface PaymentStats {
  pending?: { count: number; totalAmount: number };
  completed?: { count: number; totalAmount: number };
  failed?: { count: number; totalAmount: number };
}

// Form types
export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface ProfileUpdateData {
  name?: string;
  email?: string;
  phone?: string;
  address?: Address;
}

// Component Props types
export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (item: T) => React.ReactNode;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}