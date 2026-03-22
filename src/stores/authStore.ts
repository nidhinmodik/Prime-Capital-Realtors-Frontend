import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import { authAPI } from '@/lib/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isHydrated: boolean;
  isAuthChecked: boolean;
  error: string | null;
  
  // Actions
  setHydrated: (hydrated: boolean) => void;
  setAuthChecked: (checked: boolean) => void;
  login: (email: string, password: string) => Promise<{ user: User; token: string }>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    role?: string;
  }) => Promise<{ user: User; token: string }>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  updateUser: (user: User) => void;
  clearError: () => void;
}

const safeLocalStorage = {
  getItem: (key: string): string | null => {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(key);
    } catch (err) {
      console.warn('[Auth] localStorage.getItem failed', err);
      return null;
    }
  },
  setItem: (key: string, value: string) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      console.warn('[Auth] localStorage.setItem failed', err);
    }
  },
  removeItem: (key: string) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(key);
    } catch (err) {
      console.warn('[Auth] localStorage.removeItem failed', err);
    }
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      isHydrated: false,
      isAuthChecked: false,
      error: null,

      setHydrated: (hydrated: boolean) => set({ isHydrated: hydrated }),
      setAuthChecked: (checked: boolean) => set({ isAuthChecked: checked }),

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          console.log('[Auth] Logging in...');
          const response = await authAPI.login({ email, password });
          const { user, token } = response.data.data;

          if (!user || !token) {
            throw new Error('Invalid login response from server');
          }

          safeLocalStorage.setItem('token', token);
          console.log('[Auth] Token stored');

          set({
            user,
            token,
            isAuthenticated: true,
            isAuthChecked: true,
            isLoading: false,
          });

          console.log('[Auth] Login successful');
          return { user, token };
        } catch (error: any) {
          console.error('[Auth] Login error:', error);
          const message = error.response?.data?.message || error.message || 'Login failed';
          set({ error: message, isLoading: false, isAuthChecked: true });
          throw new Error(message);
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          console.log('[Auth] Registering user...', data);
          const response = await authAPI.register(data);
          console.log('[Auth] Registration response:', response);
          const { user, token } = response.data.data;
          
          console.log('[Auth] Extracted user:', user);
          console.log('[Auth] Extracted token:', token ? 'token exists' : 'no token');

          if (token) {
            localStorage.setItem('token', token);
            console.log('[Auth] Token stored in localStorage');
          }

          set({
            user,
            token,
            isAuthenticated: true,
            isAuthChecked: true,
            isLoading: false,
          });
          console.log('[Auth] Registration successful', { user });
          return { user, token };
        } catch (error: any) {
          console.error('[Auth] Registration error:', error);
          console.error('[Auth] Error response data:', error.response?.data);
          const message = error.response?.data?.message || error.message || 'Registration failed';
          set({ error: message, isLoading: false, isAuthChecked: true });
          throw new Error(message);
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await authAPI.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          localStorage.removeItem('token');
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isAuthChecked: false,
            isLoading: false,
            error: null,
          });
        }
      },

      fetchUser: async () => {
        const token = safeLocalStorage.getItem('token');
        if (!token) {
          console.log('[Auth] No token found, skipping user fetch');
          set({ isAuthenticated: false, user: null, isLoading: false, isAuthChecked: true });
          return;
        }

        set({ isLoading: true });
        try {
          console.log('[Auth] Fetching user data...');
          const response = await authAPI.getMe();
          set({
            user: response.data.data.user,
            token,
            isAuthenticated: true,
            isAuthChecked: true,
            isLoading: false,
          });
          console.log('[Auth] User fetched successfully');
        } catch (error: any) {
          console.log('[Auth] Fetch user error - clearing auth state', error);
          safeLocalStorage.removeItem('token');
          safeLocalStorage.removeItem('auth-storage');
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isAuthChecked: true,
            isLoading: false,
          });
        }
      },

      updateUser: (user: User) => {
        set({ user });
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        isAuthChecked: state.isAuthChecked,
      }),
    }
  )
);