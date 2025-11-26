import { getUnitOptions } from './units';
// Utility functions for consistent pricing across the application

/**
 * Calculate the final price for a product with variant
 * @param {Object} product - Product object
 * @param {Object} variant - Variant object with priceMultiplier
 * @returns {number} - Final calculated price
 */
export const calculateProductPrice = (product, variant = null) => {
  if (!product) return 0;
  const baseRaw = product.basePrice ?? product.price ?? 0;
  const base = Number(baseRaw);
  const mult = Number((variant && typeof variant.priceMultiplier === 'number') ? variant.priceMultiplier : 1);
  const baseSafe = Number.isFinite(base) ? base : 0;
  const multSafe = Number.isFinite(mult) ? mult : 1;
  const out = baseSafe * multSafe;
  return Number.isFinite(out) ? out : 0;
};

/**
 * Format price to Indian Rupees with proper decimals
 * @param {number} price - Price to format
 * @returns {string} - Formatted price string
 */
export const formatPrice = (price) => {
  const n = Number(price);
  const safe = Number.isFinite(n) ? n : 0;
  return `₹${safe.toFixed(2)}`;
};

/**
 * Convert price to INR format (used in existing components)
 * @param {number} price - Price to convert
 * @returns {number} - Rounded price
 */
export const convertToINR = (price) => {
  const n = Number(price);
  return Number.isFinite(n) ? Math.round(n) : 0;
};

/**
 * Get display price for a product with variant
 * @param {Object} product - Product object
 * @param {Object} variant - Variant object
 * @returns {string} - Formatted display price
 */
export const getDisplayPrice = (product, variant = null) => {
  const price = calculateProductPrice(product, variant);
  return formatPrice(price);
};

/**
 * Calculate item total price (price * quantity)
 * @param {Object} product - Product object
 * @param {Object} variant - Variant object
 * @param {number} quantity - Quantity
 * @returns {number} - Total price
 */
export const calculateItemTotal = (product, variant = null, quantity = 1) => {
  const unitPrice = calculateProductPrice(product, variant);
  return unitPrice * quantity;
};

/**
 * Get the default weight/variant for a product
 * @param {Object} product - Product object
 * @returns {Object|null} - Default weight object or null
 */
export const getDefaultWeight = (product) => {
  if (!product) return null;
  const raw = (product.weights && product.weights.length > 0)
    ? product.weights[0]
    : (product.variants && product.variants.length > 0)
      ? product.variants[0]
      : getStandardWeights(product)[0] || null;
  if (!raw) return null;
  return normalizeWeightOption(raw, product);
};

/**
 * Create variant object from weight selection
 * @param {Object} weight - Weight object from product.weights
 * @param {Object} product - Product object (for price calculation)
 * @returns {Object} - Variant object for cart/orders
 */
export const createVariantFromWeight = (weight, product) => {
  if (!weight || !product) return null;
  const normalized = normalizeWeightOption(weight, product);
  return {
    weight: normalized.label,
    priceMultiplier: normalized.priceMultiplier,
    price: calculateProductPrice(product, normalized)
  };
};

/**
 * Normalize a single weight/variant option into { value, label, priceMultiplier }
 * Supports backend style { weight, price } and frontend style { value, label, priceMultiplier }
 */
export const normalizeWeightOption = (weight, product) => {
  if (!weight) return { value: 1, label: product?.unit || '1 kg', priceMultiplier: 1 };
  const base = product?.basePrice || product?.price || 1;
  if (typeof weight.priceMultiplier === 'number' && weight.label != null && weight.value != null) {
    return weight;
  }
  if (weight.weight != null) {
    const val = parseFloat(weight.weight) || 1;
    const pm = (typeof weight.price === 'number' && base > 0) ? (weight.price / base) : 1;
    return { value: val, label: weight.weight, priceMultiplier: pm };
  }
  // Last resort: best-effort
  return {
    value: weight.value ?? 1,
    label: weight.label ?? (product?.unit || '1 kg'),
    priceMultiplier: typeof weight.priceMultiplier === 'number' ? weight.priceMultiplier : 1,
  };
};

/**
 * Normalize an array of weight options
 */
export const normalizeWeights = (weights = [], product) => {
  return (weights || []).map(w => normalizeWeightOption(w, product));
};

/**
 * Consolidate weight options shown to users. Prefers admin-defined weights,
 * otherwise falls back to inferred unit options.
 */
export const getWeightOptions = (product) => {
  if (!product) return [];
  if (Array.isArray(product.weights) && product.weights.length > 0) {
    return normalizeWeights(product.weights, product);
  }
  return getUnitOptions(product);
};

/**
 * Provide a standard set of weight options when a product doesn't define any.
 * 250 g, 500 g, 750 g, 1 kg, 2 kgs
 */
export const getStandardWeights = (product) => {
  return [
    { value: 0.25, label: '250 grams', priceMultiplier: 0.25 },
    { value: 0.5, label: '500 grams', priceMultiplier: 0.5 },
    { value: 0.75, label: '750 grams', priceMultiplier: 0.75 },
    { value: 1, label: '1 kg', priceMultiplier: 1 },
    { value: 2, label: '2 kgs', priceMultiplier: 2 },
  ];
};
