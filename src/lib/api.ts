import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

console.log('[API] Using API URL:', API_URL);

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Get token from localStorage
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    // Let the browser set the correct multipart/form-data boundary when sending FormData
    if (config.data instanceof FormData && config.headers) {
      if (config.headers['Content-Type']) {
        delete config.headers['Content-Type'];
      }
      if (config.headers['content-type']) {
        delete config.headers['content-type'];
      }
    }
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('[API] Added authorization header');
    }
    
    console.log('[API Request]', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error: AxiosError) => {
    console.error('[API Request Error]', error.message);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('[API Response]', response.status, response.config.url);
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    // Don't log 401 errors for /auth/me on initial load (expected when no token)
    if (!(error.response?.status === 401 && error.config?.url?.includes('/auth/me'))) {
      console.error('[API Error]', {
        status: error.response?.status,
        message: error.message,
        url: error.config?.url,
        data: error.response?.data
      });
    }
    
    // Handle 401 errors
    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;
      
      // Clear token and redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('auth-storage');
        localStorage.removeItem('user');
        // Redirect after a brief delay to ensure cleanup
        setTimeout(() => {
          window.location.href = '/login';
        }, 100);
      }
    }
    
    return Promise.reject(error);
  }
);

// API methods
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  register: (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    role?: string;
  }) => api.post('/auth/register', data),
  
  logout: () => api.post('/auth/logout'),
  
  getMe: () => api.get('/auth/me'),
  
  updateProfile: (data: any) => api.put('/auth/profile', data),
  
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) => api.put('/auth/change-password', data),
  
  registerStaff: (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => api.post('/auth/register-staff', data),
};

export const userAPI = {
  getUsers: (params?: Record<string, any>) =>
    api.get('/users', { params }),
  
  getStaff: (params?: Record<string, any>) =>
    api.get('/users/staff', { params }),
  
  getCustomers: (params?: Record<string, any>) =>
    api.get('/users/customers', { params }),
  
  getUser: (id: string) => api.get(`/users/${id}`),
  
  deleteUser: (id: string) => api.delete(`/users/${id}`),
  
  toggleUserStatus: (id: string) => api.patch(`/users/${id}/toggle-status`),
  
  getDashboardStats: () => api.get('/users/stats'),
};

export const projectAPI = {
  getProjects: (params?: Record<string, any>) =>
    api.get('/projects', { params }),
  
  getProject: (id: string) => api.get(`/projects/${id}`),
  
  createProject: (data: FormData) => api.post('/projects', data),
  
  updateProject: (id: string, data: any) => api.put(`/projects/${id}`, data),
  
  deleteProject: (id: string) => api.delete(`/projects/${id}`),
  
  uploadImages: (id: string, formData: FormData) =>
    api.post(`/projects/${id}/images`, formData),
  
  deleteImage: (projectId: string, imageId: string) =>
    api.delete(`/projects/${projectId}/images/${imageId}`),
  
  togglePublish: (id: string) => api.patch(`/projects/${id}/toggle-publish`),
  
  getStats: () => api.get('/projects/admin/stats'),
};

export const paymentAPI = {
  getAllPayments: (params?: Record<string, any>) =>
    api.get('/payments', { params }),
  
  getMyPayments: (params?: Record<string, any>) =>
    api.get('/payments/my-payments', { params }),
  
  getPayment: (id: string) => api.get(`/payments/${id}`),
  
  createPayment: (data: any) => api.post('/payments', data),
  
  updatePaymentStatus: (id: string, data: { status: string; failureReason?: string }) =>
    api.patch(`/payments/${id}/status`, data),
  
  getStats: () => api.get('/payments/stats'),
  
  getCustomerPaymentHistory: (userId: string) =>
    api.get(`/payments/customer/${userId}`),
  
  markPaymentCompleted: (paymentId: string, data: { transactionId: string; amount?: number; paidAt?: string }) =>
    api.patch(`/payments/${paymentId}/status`, { status: 'completed', ...data }),
  
};

export default api;