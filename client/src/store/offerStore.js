import { create } from 'zustand';
import api from '../services/api';

const useOfferStore = create((set, get) => ({
  offers: [],
  loading: false,

  // Initialize offers from API
  initOffers: async () => {
    try {
      set({ loading: true });
      const response = await api.get('/offers');
      const data = response?.data;
      if (data?.status === 'success' && Array.isArray(data?.data)) {
        set({ offers: data.data });
      } else {
        set({ offers: [] });
      }
    } catch (error) {
      console.error('❌ Failed to load offers from API:', error.message);
      set({ offers: [] });
    } finally {
      set({ loading: false });
    }
  },

  // Admin: create
  addOffer: async (payload) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');
      const res = await api.post('/offers', payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.status === 'success') {
        set({ offers: [...get().offers, res.data.data] });
        return { success: true, offer: res.data.data };
      }
      throw new Error('Failed to create offer');
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  // Admin: update
  updateOffer: async (id, payload) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');
      const res = await api.put(`/offers/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.status === 'success') {
        const updated = res.data.data;
        set({ offers: get().offers.map(o => (o._id === id ? updated : o)) });
        return { success: true };
      }
      throw new Error('Failed to update offer');
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  // Admin: delete
  deleteOffer: async (id) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');
      const res = await api.delete(`/offers/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.status === 'success') {
        set({ offers: get().offers.filter(o => o._id !== id) });
        return { success: true };
      }
      throw new Error('Failed to delete offer');
    } catch (e) {
      return { success: false, error: e.message };
    }
  },
}));

export default useOfferStore;
