import { create } from 'zustand';

const useWishlistStore = create((set, get) => ({
  wishlist: [],
  loading: false,

  // Initialize wishlist from localStorage
  initWishlist: () => {
    try {
      const savedWishlist = localStorage.getItem('wishlist');
      if (savedWishlist) {
        set({ wishlist: JSON.parse(savedWishlist) });
      }
    } catch (error) {
      console.error('Failed to load wishlist from localStorage:', error);
      set({ wishlist: [] });
    }
  },

  // Save wishlist to localStorage
  saveWishlist: (wishlist) => {
    try {
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
    } catch (error) {
      console.error('Failed to save wishlist to localStorage:', error);
    }
  },

  // Add item to wishlist
  addToWishlist: (productId) => {
    try {
      const { wishlist, saveWishlist } = get();
      
      if (!wishlist.includes(productId)) {
        const newWishlist = [...wishlist, productId];
        set({ wishlist: newWishlist });
        saveWishlist(newWishlist);
        return { success: true };
      }
      
      return { success: false, error: 'Item already in wishlist' };
    } catch (error) {
      console.error('Failed to add to wishlist:', error);
      return { success: false, error: error.message };
    }
  },

  // Remove item from wishlist
  removeFromWishlist: (productId) => {
    try {
      const { wishlist, saveWishlist } = get();
      const newWishlist = wishlist.filter(id => id !== productId);
      set({ wishlist: newWishlist });
      saveWishlist(newWishlist);
      return { success: true };
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
      return { success: false, error: error.message };
    }
  },

  // Check if item is in wishlist
  isInWishlist: (productId) => {
    const { wishlist } = get();
    return wishlist.includes(productId);
  },

  // Clear wishlist
  clearWishlist: () => {
    set({ wishlist: [] });
    localStorage.removeItem('wishlist');
  },

  // Get wishlist count
  getWishlistCount: () => {
    const { wishlist } = get();
    return wishlist.length;
  }
}));

export default useWishlistStore;
