import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  Star,
  Truck,
  Shield,
  ArrowLeft,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import useProductStore from '../store/productStore';
import useCartStore from '../store/cartStore';
import { getProductId } from '../utils/idHelpers';
import { getUnitOptions } from '../utils/units';
import { calculateProductPrice } from '../utils/priceUtils';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [selectedWeight, setSelectedWeight] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const { products, initProducts } = useProductStore();
  const { addToCart } = useCartStore();

  // Dynamic unit options per product will be derived at runtime

  // ✅ Init product list
  useEffect(() => {
    if (!products || products.length === 0) {
      initProducts();
    }
  }, [initProducts, products]);

  // ✅ Find product by ID
  useEffect(() => {
    if (!products || products.length === 0) return;
    const found = products.find((p) => getProductId(p) === id?.toString());
    if (found) {
      setProduct(found);
      const unitOptions = getUnitOptions(found);
      const defaultOption = unitOptions.find(o => o.priceMultiplier === 1) || unitOptions[0];
      setSelectedWeight(defaultOption);
    }

    // wishlist sync
    const wishlist = localStorage.getItem('wishlist');
    if (wishlist && found) {
      const wishlistIds = JSON.parse(wishlist);
      setIsInWishlist(wishlistIds.includes(getProductId(found)));
    }
  }, [products, id]);

  // ✅ Price calculations - using standardized utility
  const calculatePrice = () => {
    if (!product || !selectedWeight) return '0.00';
    const variant = product.variants.find(v => v.weight === selectedWeight.label);
    if (variant) {
      return variant.price.toFixed(2);
    }
    // Fallback to base price if no variant is selected or found
    return product.basePrice.toFixed(2);
  };


  // ✅ Add to cart
  const handleAddToCart = () => {
    if (!selectedWeight) {
      toast.error('Please select a weight option');
      return;
    }
    const variant = {
      weight: selectedWeight.label,
      priceMultiplier: selectedWeight.priceMultiplier,
      price: Number(calculatePrice()),
    };
    const result = addToCart(getProductId(product), quantity, variant, product);
    if (result.success) {
      toast.success(
        `Added ${quantity} × ${product.name} (${selectedWeight.label}) to cart!`
      );
    } else {
      toast.error(result.error || 'Failed to add to cart');
    }
  };

  // ✅ Wishlist toggle
  const toggleWishlist = () => {
    const wishlist = localStorage.getItem('wishlist');
    const wishlistIds = wishlist ? JSON.parse(wishlist) : [];
    const pid = getProductId(product);
    if (isInWishlist) {
      const updated = wishlistIds.filter((id) => id !== pid);
      localStorage.setItem('wishlist', JSON.stringify(updated));
      setIsInWishlist(false);
      toast.success('Removed from wishlist');
    } else {
      wishlistIds.push(pid);
      localStorage.setItem('wishlist', JSON.stringify(wishlistIds));
      setIsInWishlist(true);
      toast.success('Added to wishlist');
    }
  };

  // ✅ Handle missing product
  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Product Not Found
          </h2>
          <Link to="/products" className="text-green-600 hover:underline">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  // ✅ Ensure stock defaults to true if not specified
  const inStock = product.inStock !== false;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back
        </button>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8 p-6 md:p-10">
            {/* Image */}
            <div>
              <div className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-gray-100">
                <img
                  src={product.images?.[0]?.url || product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src =
                      '/images/default-placeholder.jpg';
                  }}
                />
              </div>
            </div>

            {/* Info */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                    {product.name}
                  </h1>
                </div>
                <button
                  onClick={toggleWishlist}
                  className="p-3 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <Heart
                    className={`w-6 h-6 ${
                      isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-400'
                    }`}
                  />
                </button>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline space-x-3">
                  <span className="text-4xl font-bold text-green-600">
                    ₹{calculatePrice()}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">Description</h3>
                <p className="text-gray-600 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="mb-6 flex flex-wrap gap-2">
                  {product.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* ✅ Unit selection */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Select Quantity</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {getUnitOptions(product).map((w) => (
                    <button
                      key={w.label}
                      onClick={() => setSelectedWeight(w)}
                      className={`px-4 py-3 rounded-lg border-2 font-medium transition-all ${
                        selectedWeight?.label === w.label
                          ? 'border-green-600 bg-green-50 text-green-700'
                          : 'border-gray-200 hover:border-green-300'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Quantity</h3>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 rounded-lg border-2 border-gray-200 hover:border-green-600 transition-colors"
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="text-2xl font-semibold w-16 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 rounded-lg border-2 border-gray-200 hover:border-green-600 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* ✅ Add to Cart */}
              <button
                onClick={handleAddToCart}
                disabled={!inStock}
                className={`w-full flex items-center justify-center space-x-2 px-8 py-4 rounded-lg font-semibold text-lg transition-all transform hover:scale-105 ${
                  inStock
                    ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <ShoppingCart className="w-6 h-6" />
                <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
              </button>

              {/* Features */}
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <Truck className="w-6 h-6 text-green-600" />
                  <div>
                    <p className="font-semibold text-sm">Fast Delivery</p>
                    <p className="text-xs text-gray-600">Same day delivery</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <Shield className="w-6 h-6 text-green-600" />
                  <div>
                    <p className="font-semibold text-sm">Quality Assured</p>
                    <p className="text-xs text-gray-600">100% fresh guarantee</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related products */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Related Products
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products
              .filter((p) => {
                const pCat = (p.category || '').toLowerCase();
                const prodCat = (product.category || '').toLowerCase();
                return (
                  pCat === prodCat &&
                  getProductId(p) !== getProductId(product)
                );
              })
              .slice(0, 4)
              .map((p) => (
                <Link
                  key={getProductId(p)}
                  to={`/products/${getProductId(p)}`}
                  className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-4"
                >
                  <img
                    src={p.images?.[0]?.url || p.image}
                    alt={p.name}
                    className="w-full h-40 object-cover rounded-lg mb-3"
                  />
                  <h3 className="font-semibold text-gray-900 mb-1">{p.name}</h3>
                  <p className="text-green-600 font-bold">
                    ₹{calculateProductPrice(p, { priceMultiplier: 1 }).toFixed(2)}
                  </p>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
