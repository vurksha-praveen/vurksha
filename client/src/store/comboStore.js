import { create } from 'zustand';
import api from '../services/api';

// Global flag to prevent duplicate API calls across the entire app
/* eslint-disable no-undef */
let combosInitialized = false;
/* eslint-enable no-undef */

const useComboStore = create((set, get) => ({
  combos: [],
  loading: false,

  // Initialize combos from API
  initCombos: async () => {
    console.log('🔍 initCombos called:', { 
      combosInitialized,
      combosLength: get().combos.length,
      loading: get().loading
    });
    
    // Don't make API call if already initialized globally
    if (combosInitialized) {
      console.log('⏭️ Skipping initCombos call (already initialized globally)');
      return;
    }

    // Don't make API call if we already have combos or are currently loading
    const state = get();
    if (state.combos.length > 0 || state.loading) {
      console.log('⏭️ Skipping initCombos call (combos exist or loading)');
      return;
    }

    console.log('🚀 Making API call for combos...');
    combosInitialized = true; // Set global flag immediately

    try {
      set({ loading: true });
      const response = await api.get('/combos');
      const data = response?.data;

      if (data?.status === 'success' && Array.isArray(data?.data)) {
        console.log('✅ Combos loaded from API:', data.data.length);
        set({ combos: data.data });
      } else {
        console.warn('⚠️ API returned empty or invalid combo structure.');
        set({ combos: [] });
      }
    } catch (error) {
      // Handle rate limiting (429) responses
      if (error.response?.status === 429) {
        console.warn('⚠️ Rate limited for combos fetch, using empty array');
        set({ combos: [] });
      } else {
        console.error('❌ Failed to load combos from API:', error.message);
        set({ combos: [] });
      }
    } finally {
      set({ loading: false });
    }
  },

  // Get all combos
  getAllCombos: () => get().combos,

  // Get combo by ID
  getComboById: (id) => {
    const { combos } = get();
    return combos.find(c => (c._id || c.id)?.toString() === id?.toString());
  },

  // Add combo (Admin only)
  addCombo: async (comboData) => {
    try {
      const { combos } = get();
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');

      const response = await api.post('/combos', comboData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.status === 'success') {
        const created = response.data.data;
        set({ combos: [...combos, created] });
        return { success: true, combo: created };
      }

      throw new Error('Failed to create combo.');
    } catch (error) {
      console.error('❌ Failed to add combo:', error.message);
      return { success: false, error: error.message };
    }
  },

  // Update existing combo
  updateCombo: async (id, comboData) => {
    try {
      const { combos } = get();
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');

      const response = await api.put(`/combos/${id}`, comboData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.status === 'success') {
        const updated = response.data.data;
        const updatedCombos = combos.map(c => (c._id === id ? updated : c));
        set({ combos: updatedCombos });
        return { success: true };
      }

      throw new Error('Failed to update combo.');
    } catch (error) {
      console.error('❌ Failed to update combo:', error.message);
      return { success: false, error: error.message };
    }
  },

  // Delete combo
  deleteCombo: async (id) => {
    try {
      const { combos } = get();
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');

      const response = await api.delete(`/combos/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.status === 'success') {
        const updatedCombos = combos.filter(c => c._id !== id);
        set({ combos: updatedCombos });
        return { success: true };
      }

      throw new Error('Failed to delete combo.');
    } catch (error) {
      console.error('❌ Failed to delete combo:', error.message);
      return { success: false, error: error.message };
    }
  },

  // Filter by category
  filterByCategory: (category) => {
    const { combos } = get();
    if (!category || category === 'all') return combos;
    return combos.filter(c => c.category === category);
  },

  // Search combos
  searchCombos: (query) => {
    const { combos } = get();
    if (!query) return combos;

    const q = query.toLowerCase();
    return combos.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
    );
  },

  // Refresh combos
  refreshCombos: async () => {
    try {
      set({ loading: true });
      const response = await api.get('/combos');
      if (response.data?.status === 'success') {
        set({ combos: response.data.data });
        return { success: true };
      }
      throw new Error('Failed to fetch combos.');
    } catch (error) {
      console.error('❌ Failed to refresh combos:', error.message);
      return { success: false, error: error.message };
    } finally {
      set({ loading: false });
    }
  },
}));

export default useComboStore;
