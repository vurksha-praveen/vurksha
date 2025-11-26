import { create } from 'zustand';
import productsComprehensive from '../data/productsComprehensive';
import api from '../services/api';
import { getUnitOptions } from '../utils/units';

// Global flag to prevent duplicate API calls across the entire app
/* eslint-disable no-undef */
let productsInitialized = false;
/* eslint-enable no-undef */

// Category normalization helper used across filters and category lists
const normalizeCategory = (v) => {
  const x = (v || '').trim().toLowerCase();
  if (!x) return '';
  if (['leafy', 'leafy greens', 'leafy-greens', 'leafygreens'].includes(x)) return 'leafy greens';
  if (['veg', 'vegetable', 'vegetables'].includes(x)) return 'vegetables';
  if (['fruit', 'fruits'].includes(x)) return 'fruits';
  if (['dairy', 'diary', 'milk'].includes(x)) return 'dairy';
  if (['combo', 'combos', 'comboes'].includes(x)) return 'combo';
  if (['offer', 'offers', 'special offers', 'discount'].includes(x)) return 'offers';
  return x;
};

const useProductStore = create((set, get) => ({
  products: [],
  loading: false,

  // ✅ Initialize products (with API + fallback)
  initProducts: async () => {
    console.log('🔍 initProducts called:', { 
      productsInitialized,
      productsLength: get().products.length,
      loading: get().loading
    });
    
    // Don't make API call if already initialized globally
    if (productsInitialized) {
      console.log('⏭️ Skipping initProducts call (already initialized globally)');
      return;
    }

    // Don't make API call if we already have products or are currently loading
    const state = get();
    if (state.products.length > 0 || state.loading) {
      console.log('⏭️ Skipping initProducts call (products exist or loading)');
      return;
    }

    console.log('🚀 Making API call for products...');
    productsInitialized = true; // Set global flag immediately

    try {
      set({ loading: true, initialized: true });
      const response = await api.get('/products');
      const data = response?.data;

      if (data?.status === 'success' && Array.isArray(data?.data) && data.data.length > 0) {
        console.log('✅ Products loaded from API:', data.data.length);
        set({ products: data.data });
      } else {
        console.warn('⚠️ Using fallback dataset — API returned empty or invalid structure.');
        const fallbackProducts = productsComprehensive.map(product => ({
          ...product,
          rating: product.rating || (3.5 + Math.random() * 1.5),
          id: product._id || product.id,
        }));
        set({ products: fallbackProducts });
      }
    } catch (error) {
      // Handle rate limiting (429) responses
      if (error.response?.status === 429) {
        console.warn('⚠️ Rate limited for products fetch, using fallback data');
        const fallbackProducts = productsComprehensive.map(product => ({
          ...product,
          rating: product.rating || (3.5 + Math.random() * 1.5),
          id: product._id || product.id,
        }));
        set({ products: fallbackProducts });
      } else {
        console.error('❌ Failed to load products from API:', error.message);
        const fallbackProducts = productsComprehensive.map(product => ({
          ...product,
          rating: product.rating || (3.5 + Math.random() * 1.5),
          id: product._id || product.id,
        }));
        set({ products: fallbackProducts });
      }
    } finally {
      set({ loading: false });
    }
  },

  // ✅ Clear all products (admin)
  clearAllProducts: async () => {
    try {
      set({ products: [] });
      return { success: true, message: 'All products cleared successfully' };
    } catch (error) {
      console.error('❌ Failed to clear products:', error.message);
      return { success: false, error: error.message };
    }
  },

  // ✅ Get all products
  getAllProducts: () => get().products,

  // ✅ Get product by ID (supports MongoDB or local)
  getProductById: (id) => {
    const { products } = get();
    return products.find(p => (p._id || p.id)?.toString() === id?.toString());
  },

  // ✅ Add product (Admin only)
  addProduct: async (productData) => {
    try {
      const { products } = get();
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');

      const response = await api.post('/admin/inventory', productData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.status === 'success') {
        const created = response.data.data;
        set({ products: [...products, created] });
        return { success: true, product: created };
      }

      throw new Error('Failed to create product.');
    } catch (error) {
      console.error('❌ Failed to add product:', error.message);
      return { success: false, error: error.message };
    }
  },

  // ✅ Update existing product
  updateProduct: async (id, productData) => {
    try {
      const { products } = get();
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');

      const response = await api.put(`/admin/inventory/${id}`, productData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.status === 'success') {
        const updated = response.data.data;
        const updatedProducts = products.map(p => (p._id === id ? updated : p));
        set({ products: updatedProducts });
        return { success: true };
      }

      throw new Error('Failed to update product.');
    } catch (error) {
      console.error('❌ Failed to update product:', error.message);
      return { success: false, error: error.message };
    }
  },

  // ✅ Delete product
  deleteProduct: async (id) => {
    try {
      const { products } = get();
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');

      const response = await api.delete(`/admin/inventory/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data?.status === 'success') {
        const updatedProducts = products.filter(p => p._id !== id);
        set({ products: updatedProducts });
        return { success: true };
      }

      throw new Error('Failed to delete product.');
    } catch (error) {
      console.error('❌ Failed to delete product:', error.message);
      return { success: false, error: error.message };
    }
  },

  // ✅ Bulk delete
  bulkDeleteProducts: async (ids) => {
    try {
      const { products } = get();
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');

      const response = await api.post(
        '/admin/inventory/bulk-delete',
        { ids },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data?.status === 'success') {
        const updatedProducts = products.filter(p => !ids.includes(p._id));
        set({ products: updatedProducts });
        return { success: true };
      }

      throw new Error('Failed to bulk delete products.');
    } catch (error) {
      console.error('❌ Bulk delete failed:', error.message);
      return { success: false, error: error.message };
    }
  },

  // ✅ Update stock quantity
  updateStock: async (id, newStock) => {
    try {
      const { products } = get();
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing.');

      const response = await api.patch(
        `/admin/inventory/${id}/stock`,
        { stock: newStock },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data?.status === 'success') {
        const updated = response.data.data;
        const updatedProducts = products.map(p => (p._id === id ? updated : p));
        set({ products: updatedProducts });
        return { success: true };
      }

      throw new Error('Failed to update stock.');
    } catch (error) {
      console.error('❌ Failed to update stock:', error.message);
      return { success: false, error: error.message };
    }
  },

  // ✅ Update weights / variants
  updateProductWeights: async (id, variants) => {
    try {
      return await get().updateProduct(id, { variants });
    } catch (error) {
      console.error('❌ Failed to update product weights:', error.message);
      return { success: false, error: error.message };
    }
  },

  // ✅ Search products
  searchProducts: (query) => {
    const { products } = get();
    if (!query) return products;

    const q = query.toLowerCase();
    return products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  },

  // ✅ Filter by category (case-insensitive)
  filterByCategory: (category) => {
    const { products } = get();
    const selected = normalizeCategory(category);
    if (selected === 'all' || !selected) return products;
    return products.filter(
      p => normalizeCategory(p.category) === selected
    );
  },

  // ✅ Filter by stock status
  getProductsByStock: (status) => {
    const { products } = get();
    switch (status) {
      case 'low':
        return products.filter(p => (p.stock || 0) < 10);
      case 'out':
        return products.filter(p => (p.stock || 0) === 0);
      case 'available':
        return products.filter(p => (p.stock || 0) > 0);
      default:
        return products;
    }
  },

  // ✅ Get category list (normalized + sorted)
  getCategories: () => {
    const { products } = get();
    const defaultCategories = ['fruits', 'vegetables', 'leafy greens', 'dairy', 'combo', 'offers'];

    const detected = products.map(p => normalizeCategory(p.category)).filter(Boolean);
    const merged = [...defaultCategories, ...detected];
    return [...new Set(merged)].sort((a, b) => a.localeCompare(b));
  },

  // ✅ Refresh products
  refreshProducts: async () => {
    try {
      set({ loading: true });
      const response = await api.get('/products');
      if (response.data?.status === 'success') {
        set({ products: response.data.data });
        return { success: true };
      }
      throw new Error('Failed to fetch products.');
    } catch (error) {
      console.error('❌ Failed to refresh products:', error.message);
      return { success: false, error: error.message };
    } finally {
      set({ loading: false });
    }
  },
}));

export default useProductStore;
