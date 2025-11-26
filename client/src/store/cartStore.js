import { create } from 'zustand';

const useCartStore = create((set, get) => ({
  cart: [],
  loading: false,

  // Initialize cart from localStorage
  initCart: () => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        // Filter out any invalid or old cart items
        const validCart = parsedCart.filter(item => 
          item && item.productId && typeof item.quantity === 'number' && item.quantity > 0
        );
        set({ cart: validCart });
        // Update localStorage with cleaned cart
        if (validCart.length !== parsedCart.length) {
          localStorage.setItem('cart', JSON.stringify(validCart));
        }
      } else {
        set({ cart: [] });
      }
    } catch (error) {
      console.error('Failed to load cart from localStorage:', error);
      set({ cart: [] });
      // Clear corrupted cart data
      localStorage.removeItem('cart');
    }
  },

  // Save cart to localStorage
  saveCart: (cart) => {
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
      console.error('Failed to save cart to localStorage:', error);
    }
  },

  addToCart: (productId, quantity = 1, variant = null, productData = null) => {
    set({ loading: true });
    try {
      const { cart, saveCart } = get();
      
      // Handle both old and new calling patterns
      let actualProductId = productId;
      let actualQuantity = quantity;
      let actualVariant = variant;
      let actualProductData = productData;
      
      // If first parameter is an object (old pattern), extract data
      if (typeof productId === 'object' && productId !== null) {
        const product = productId;
        actualProductId = product._id || product.id;
        actualQuantity = product.quantity || 1;
        actualVariant = product.variant || null;
        actualProductData = product;
      }
      
      // Check if it's a combo item
      const isCombo = typeof actualProductId === 'string' && actualProductId.startsWith('combo-');
      
      // Find existing item - check both productId and variant
      const existingItemIndex = cart.findIndex(item => {
        // For combos, we want to match the exact productId including 'combo-' prefix
        if (isCombo) {
          return item.productId === actualProductId; // Match combo IDs exactly
        }
        // For regular products, match productId and variant
        return item.productId === actualProductId && 
               JSON.stringify(item.variant) === JSON.stringify(actualVariant);
      });

      let newCart;
      if (existingItemIndex >= 0) {
        // Update existing item
        newCart = cart.map((item, index) => 
          index === existingItemIndex 
            ? { 
                ...item, 
                quantity: item.quantity + actualQuantity,
                price: isCombo ? (actualProductData?.price || item.price) : item.price,
                unitPrice: actualVariant?.price || item.unitPrice || actualProductData?.basePrice || item.price,
                weight: actualVariant?.weight || item.weight || actualProductData?.unit || null
              }
            : item
        );
      } else {
        // Add new item
        const cartItem = {
          id: Date.now().toString(),
          productId: actualProductId, // This includes 'combo-' prefix for combos
          type: isCombo ? 'combo' : 'product',
          quantity: actualQuantity,
          variant: actualVariant,
          addedAt: new Date().toISOString()
        };
        
        // Add product data if available
        if (actualProductData) {
          cartItem.name = actualProductData.name;
          // Use variant price if available, otherwise fall back to product base price
          cartItem.price = actualVariant?.price || actualProductData.price || actualProductData.basePrice;
          cartItem.unitPrice = cartItem.price;
          cartItem.weight = actualVariant?.weight || actualProductData.unit || null;
          cartItem.image = actualProductData.images?.[0]?.url || actualProductData.image;
          cartItem.category = actualProductData.category || (isCombo ? 'combo' : 'product');
        }
        
        newCart = [...cart, cartItem];
      }

      set({ cart: newCart, loading: false });
      saveCart(newCart);
      return { success: true };
    } catch (error) {
      set({ loading: false });
      return { success: false, error: error.message || 'Failed to add to cart' };
    }
  },

  updateCartItem: (productId, variantOrQuantity, maybeQuantity) => {
    try {
      const { cart, saveCart } = get();
      // Backward compatibility: if only (productId, quantity) provided
      const variantProvided = typeof variantOrQuantity === 'object' || variantOrQuantity === null;
      const variant = variantProvided ? variantOrQuantity : null;
      const quantity = variantProvided ? maybeQuantity : variantOrQuantity;

      if (typeof quantity !== 'number' || quantity < 1) return;

      const newCart = cart.map(item => {
        const sameProduct = (item.productId?.toString() === (productId?.toString()));
        const sameVariant = JSON.stringify(item.variant) === JSON.stringify(variant);
        if (variantProvided) {
          return (sameProduct && sameVariant) ? { ...item, quantity } : item;
        }
        // If variant not provided, fallback to productId match only
        return sameProduct ? { ...item, quantity } : item;
      });
      set({ cart: newCart });
      saveCart(newCart);
    } catch (error) {
      console.error('Failed to update cart:', error);
    }
  },

  removeFromCart: (productId, variant = null) => {
    try {
      const { cart, saveCart } = get();
      const newCart = cart.filter(item => 
        !(item.productId === productId && 
          JSON.stringify(item.variant) === JSON.stringify(variant))
      );
      set({ cart: newCart });
      saveCart(newCart);
    } catch (error) {
      console.error('Failed to remove from cart:', error);
    }
  },

  clearCart: () => {
    try {
      set({ cart: [] });
      localStorage.removeItem('cart');
    } catch (error) {
      console.error('Failed to clear cart:', error);
    }
  },

  getCartTotal: () => {
    const { cart } = get();
    return cart.reduce((total, item) => {
      // This would need product data to calculate actual total
      // For now, return a placeholder
      return total + (item.quantity * 50); // Placeholder price
    }, 0);
  },

  getCartCount: () => {
    const { cart } = get();
    return cart.reduce((count, item) => count + item.quantity, 0);
  },
}));

export default useCartStore;
