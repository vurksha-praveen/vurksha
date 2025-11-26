import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useCartStore from '../../store/cartStore';
import { calculateProductPrice, convertToINR } from '../../utils/priceUtils';
import { getPlaceholderImage } from '../../utils/constants';
import { getProductId } from '../../utils/idHelpers';
import { getUnitOptions } from '../../utils/units';

const ProductCard = ({ product }) => {
  const [selectedWeight, setSelectedWeight] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const { addToCart: addToCartStore, initCart } = useCartStore();

  const isCombo = (product.category || '').toLowerCase() === 'combo' || product.isCombo === true;
  const comboItemsCount = (() => {
    if (product.items && Array.isArray(product.items)) {
      return product.items.length;
    }
    const desc = product?.description || '';
    const match = desc.split('\n').filter((line) => line.trim().startsWith('•'));
    return match.length || undefined;
  })();

  // Initialize default unit option per product
  useEffect(() => {
    if (isCombo) {
      // For combos, use a simple fixed option
      setSelectedWeight({ label: '1 combo', priceMultiplier: 1 });
    } else {
      const unitOptions = getUnitOptions(product);
      const defaultOption = unitOptions.find(o => o.priceMultiplier === 1) || unitOptions[0];
      setSelectedWeight(defaultOption);
    }
  }, [product, isCombo]);

  // Initialize cart store
  useEffect(() => {
    initCart();
  }, [initCart]);

  const calculatePrice = () => {
    if (!selectedWeight) return convertToINR(product.price || 0);
    const price = calculateProductPrice(product, selectedWeight);
    return convertToINR(price);
  };


  const addToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!selectedWeight) {
      toast.error('Please wait for the product to load');
      return;
    }

    setIsAddingToCart(true);

    try {
      const price = calculateProductPrice(product, selectedWeight);
      const result = addToCartStore(getProductId(product), 1, {
        weight: selectedWeight.label,
        priceMultiplier: selectedWeight.priceMultiplier,
        price: price,
      });

      if (result.success) {
        toast.success(`${product.name} (${selectedWeight.label}) added to cart!`);
      } else {
        toast.error(result.error || 'Failed to add to cart');
      }
    } catch {
      toast.error('Failed to add to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };

  // Wishlist logic
  useEffect(() => {
    const saved = localStorage.getItem('wishlist');
    const ids = saved ? JSON.parse(saved) : [];
    const pid = getProductId(product);
    setIsWishlisted(ids.includes(pid));
  }, [product]);

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const saved = localStorage.getItem('wishlist');
    const ids = saved ? JSON.parse(saved) : [];
    const pid = getProductId(product);
    let updated;
    if (ids.includes(pid)) {
      updated = ids.filter((id) => id !== pid);
      setIsWishlisted(false);
      toast.success('Removed from wishlist');
    } else {
      updated = [...ids, pid];
      setIsWishlisted(true);
      toast.success('Added to wishlist');
    }
    localStorage.setItem('wishlist', JSON.stringify(updated));
  };

  return (
    <div
      className="group relative bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/products/${getProductId(product)}`} className="block">
        {/* Product Image */}
        <div className="relative overflow-hidden">
          <img
            src={product.images?.[0]?.url || product.image || getPlaceholderImage()}
            alt={product.name}
            className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
            onError={(e) => {
              e.target.src = getPlaceholderImage();
            }}
          />

          {/* Wishlist Button */}
          <button
            onClick={toggleWishlist}
            className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-300 ${
              isWishlisted
                ? 'bg-red-500 text-white'
                : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-500'
            } ${isHovered ? 'opacity-100' : 'opacity-0 translate-y-2'}`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

        </div>

        {/* Product Info */}
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-2 text-gray-900 line-clamp-1 group-hover:text-green-600 transition-colors">
            {product.name}
          </h3>

          {isCombo && (
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-1 rounded-full">
                Mixed Combo
              </span>
              {comboItemsCount ? (
                <span className="text-xs text-gray-600">Contains: {comboItemsCount} items</span>
              ) : null}
            </div>
          )}

          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>

          {/* Unit Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Quantity:</label>
            <div className="flex flex-wrap gap-2">
              {(isCombo ? [{ label: '1 combo', priceMultiplier: 1 }] : getUnitOptions(product)).map((weight) => (
                <button
                  key={weight.label}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedWeight(weight);
                  }}
                  className={`flex-1 min-w-0 px-2 py-2 text-xs font-medium rounded-lg border-2 transition-all duration-200 transform hover:scale-105 ${
                    selectedWeight?.label === weight.label
                      ? 'border-green-500 bg-green-50 text-green-700 shadow-md ring-2 ring-green-200'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:bg-green-50 hover:shadow-sm'
                  }`}
                >
                  <div className="text-center">
                    <div className="font-bold text-xs">{weight.label}</div>
                    <div className="text-xs opacity-75 font-medium">
                      ₹{convertToINR((product.basePrice || product.price || 0) * (weight.priceMultiplier || 1))}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex flex-col">
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-green-600">₹{calculatePrice()}</span>
              </div>
            </div>
          </div>

          {/* Add to Cart */}
          <button
            onClick={addToCart}
            disabled={isAddingToCart}
            className={`w-full font-medium py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center space-x-2 ${
              isAddingToCart
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{isAddingToCart ? 'Adding…' : 'Add to Cart'}</span>
          </button>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
