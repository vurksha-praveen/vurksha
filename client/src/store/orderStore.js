import { create } from 'zustand';
import productsComprehensive from '../data/productsComprehensive';
import api from '../services/api';

const useOrderStore = create((set, get) => ({
  orders: [],
  loading: false,

  // 🧭 Initialize orders from API with localStorage fallback
  initOrders: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/orders');
      if (response.data?.status === 'success') {
        const orders = response.data.data || [];
        set({ orders });
        get().saveOrders(orders);
        return orders;
      }
    } catch (error) {
      console.warn('⚠️ Falling back to local orders cache:', error?.message || error);
      try {
        const savedOrders = localStorage.getItem('orders');
        if (savedOrders) {
          const parsed = JSON.parse(savedOrders);
          set({ orders: parsed });
          return parsed;
        }
      } catch (storageError) {
        console.error('❌ Failed to load orders from localStorage:', storageError);
        set({ orders: [] });
      }
    } finally {
      set({ loading: false });
    }
    return [];
  },

  // 💾 Save orders to localStorage
  saveOrders: (orders) => {
    try {
      localStorage.setItem('orders', JSON.stringify(orders));
    } catch (error) {
      console.error('❌ Failed to save orders to localStorage:', error);
    }
  },

  // 🧾 Create new order
  createOrder: async (orderPayload) => {
    const { orders, saveOrders } = get();
    try {
      // ✅ Ensure orderNumber is generated if not present
      const orderNumber = orderPayload.orderNumber || `ORD-${Date.now()}`;
      const payloadWithNumber = { ...orderPayload, orderNumber };

      console.log('🧾 Order Payload Sent:', payloadWithNumber);

      const response = await api.post('/orders', payloadWithNumber);
      const order = response?.data?.data;

      if (!order) throw new Error('Malformed order response from API');

      // 🧩 Update local state and cache
      const updatedOrders = [order, ...orders];
      set({ orders: updatedOrders });
      saveOrders(updatedOrders);

      console.log(`✅ Order created successfully! Order ID: ${order._id || order.orderNumber}`);
      return { success: true, order };

    } catch (error) {
      console.error('❌ Failed to create order via API:', error);
      const message = error?.response?.data?.message || error.message || 'Failed to place order';
      return { success: false, error: message };
    }
  },

  // 🔄 Update order status (local only)
  updateOrderStatus: (orderId, status) => {
    try {
      const { orders, saveOrders } = get();
      const updatedOrders = orders.map(order =>
        (order._id || order.orderId || order.orderNumber) === orderId
          ? { ...order, status, updatedAt: new Date().toISOString() }
          : order
      );

      set({ orders: updatedOrders });
      saveOrders(updatedOrders);

      console.log(`✅ Order status updated for ${orderId}: ${status}`);
      return { success: true };
    } catch (error) {
      console.error('❌ Failed to update order status:', error);
      return { success: false, error: error.message };
    }
  },

  // 👤 Get orders by user (for user dashboard)
  getUserOrders: (userIdentifier) => {
    const { orders } = get();
    if (!userIdentifier) return orders;

    return orders.filter(order => {
      const orderEmail = order.customerEmail || order.user?.email;
      const orderUserId = typeof order.user === 'object' ? order.user?._id : order.user;
      return orderEmail === userIdentifier || orderUserId === userIdentifier;
    });
  },

  // 🧮 Get all orders (for admin dashboard)
  getAllOrders: () => {
    const { orders } = get();
    return orders;
  },

  // 🔍 Get single order by ID
  getOrderById: (orderId) => {
    const { orders } = get();
    return orders.find(order => (order._id || order.orderId || order.orderNumber) === orderId);
  },

  // 💰 Calculate order total (used in checkout)
  calculateOrderTotal: (items) => {
    if (!Array.isArray(items) || items.length === 0) return 0;

    return items.reduce((total, item) => {
      const product = productsComprehensive.find(p => p.id === item.productId);
      if (!product) return total;
      const basePrice = product.basePrice || 0;
      const multiplier = item.variant?.priceMultiplier || 1;
      const itemTotal = basePrice * multiplier * (item.quantity || 1);

      return total + itemTotal;
    }, 0);
  }
}));

export default useOrderStore;
