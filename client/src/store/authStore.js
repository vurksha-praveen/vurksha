import { create } from 'zustand';
import api from '../services/api';

// Global flag to prevent duplicate fetchUser calls across the entire app
/* eslint-disable no-undef */
let userFetched = false;
/* eslint-enable no-undef */

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/login', { 
        email: email.trim().toLowerCase(), 
        password 
      });
      
      if (response.data.status === 'success') {
        const { token, refreshToken, user } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        
        set({ user, token, isAuthenticated: true, loading: false });
        return { success: true, user };
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },

  register: async (userData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/register', {
        ...userData,
        email: userData.email.trim().toLowerCase(),
        name: userData.name.trim()
      });
      
      if (response.data.status === 'success') {
        const { token, refreshToken, user } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        
        set({ user, token, isAuthenticated: true, loading: false });
        return { success: true, user };
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Registration failed';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },

  logout: async (showMessage = true) => {
    try {
      // Call logout endpoint to clear server-side sessions if needed
      await api.post('/auth/logout');
    } catch (error) {
      // Continue with logout even if server call fails
      console.error('Logout error:', error);
    } finally {
      // Clear local storage and state
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      set({ user: null, token: null, isAuthenticated: false, error: null });
      
      // Reset the global flag on logout
      userFetched = false;
      
      if (showMessage) {
        // Use dynamic import to avoid circular dependency
        import('react-hot-toast').then(({ toast }) => {
          toast.success('Successfully logged out');
        });
      }
      
      // Redirect to login page
      window.location.href = '/login';
    }
  },

  fetchUser: async () => {
    console.log('🔍 fetchUser called:', { userFetched });
    
    // Don't make API call if already fetched globally
    if (userFetched) {
      console.log('⏭️ Skipping fetchUser call (already fetched globally)');
      return;
    }

    console.log('🚀 Making API call for user data...');
    userFetched = true; // Set global flag immediately

    try {
      const response = await api.get('/auth/me');
      const user = response.data.user || response.data.data?.user || response.data.data;
      if (user) set({ user });
    } catch (error) {
      // Handle rate limiting (429) responses
      if (error.response?.status === 429) {
        console.warn('Rate limited for user fetch, will retry later');
        // Don't logout for rate limiting, just log and continue
      } else {
        console.error('Failed to fetch user:', error);
        // For other errors, logout to be safe
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        set({ user: null, token: null, isAuthenticated: false });
      }
    }
  },

  clearError: () => set({ error: null }),

  // Refresh token
  refreshToken: async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await api.post('/auth/refresh-token', { refreshToken });
      
      if (response.data.status === 'success') {
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        set({ token, user });
        return { success: true };
      } else {
        throw new Error(response.data.message || 'Token refresh failed');
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      // Clear tokens and logout
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      set({ user: null, token: null, isAuthenticated: false });
      throw error;
    }
  },
  
  // Google Sign In
  loginWithGoogle: async (idToken) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/google', { id_token: idToken });
      
      if (response.data.status === 'success') {
        const { token, refreshToken, user } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        
        set({ user, token, isAuthenticated: true, loading: false });
        return { success: true, user };
      } else {
        throw new Error(response.data.message || 'Google sign in failed');
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Google sign in failed';
      set({ error: message, loading: false });
      return { success: false, error: message };
    }
  },
}));

export default useAuthStore;
