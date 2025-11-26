import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingCart, Heart, Package } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useComboStore from '../store/comboStore';
import useCartStore from '../store/cartStore';
import useWishlistStore from '../store/wishlistStore';

const Combos = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { combos, loading, initCombos } = useComboStore();
  const { addToCart, initCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, isInWishlist, initWishlist } = useWishlistStore();

  useEffect(() => {
    if (!combos || combos.length === 0) {
      initCombos();
    }
    initCart();
    initWishlist();
  }, [initCombos, initCart, initWishlist, combos]);

  const categories = useMemo(() => {
    const cats = Array.isArray(combos) ? combos.map(c => c.category).filter(Boolean) : [];
    return ['all', ...Array.from(new Set(cats))];
  }, [combos]);

  const filteredCombos = useMemo(() => {
    if (selectedCategory === 'all') return combos;
    return (combos || []).filter(c => c.category === selectedCategory);
  }, [combos, selectedCategory]);

  const handleAddToCart = (combo) => {
    const productId = `combo-${combo._id || combo.id}`;
    const result = addToCart(productId, 1, null, {
      ...combo,
      price: combo.price,
      image: combo.image,
      category: 'combo'
    });
    if (result?.success) {
      toast.success(`${combo.name} added to cart!`);
    } else {
      toast.error(result?.error || 'Failed to add to cart');
    }
  };

  const handleWishlistToggle = (combo) => {
    const key = `combo-${combo._id || combo.id}`;
    if (isInWishlist(key)) {
      const res = removeFromWishlist(key);
      if (res.success) toast.success('Removed from wishlist');
      else toast.error(res.error || 'Failed to remove');
    } else {
      const res = addToWishlist(key);
      if (res.success) toast.success('Added to wishlist!');
      else toast.error(res.error || 'Already in wishlist');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-full mb-4">
            <Package className="w-10 h-10 text-orange-600" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-600 to-yellow-600 bg-clip-text text-transparent mb-4">
            Combo Packs
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Save more with our specially curated combo packs. Fresh products bundled together for your convenience!
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex justify-center mb-8 animate-fade-in-up">
          <div className="inline-flex bg-white rounded-full shadow-lg p-2 space-x-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2 rounded-full font-medium transition-all transform hover:scale-105 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-orange-600 to-yellow-600 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Combos Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCombos.map((combo, index) => (
            <div
              key={combo._id || combo.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden transform transition-all duration-500 hover:scale-105 hover:shadow-2xl animate-fade-in-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Image */}
              <div className="relative">
                <img
                  src={combo.image || '/images/combos/default-combo.jpg'}
                  alt={combo.name}
                  className="w-full h-56 object-cover"
                  onError={(e) => {
                    e.target.src = '/images/combos/default-combo.jpg';
                  }}
                />

                {/* Wishlist Button */}
                <button
                  onClick={() => handleWishlistToggle(combo)}
                  className="absolute top-4 left-4 p-3 bg-white rounded-full shadow-lg hover:bg-pink-50 transition-all transform hover:scale-110"
                >
                  <Heart className={`w-5 h-5 ${isInWishlist(`combo-${combo._id || combo.id}`) ? 'text-pink-600' : 'text-pink-500'}`} />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{combo.name}</h3>
                <p className="text-gray-600 mb-4">{combo.description}</p>

                {/* Products List */}
                <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-4 mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                    <Package className="w-4 h-4 mr-2 text-orange-600" />
                    Includes:
                  </h4>
                  <ul className="space-y-1">
                    {(combo.items || []).map((item, idx) => (
                      <li key={idx} className="text-sm text-gray-700 flex items-center">
                        <span className="w-2 h-2 bg-orange-400 rounded-full mr-2"></span>
                        {item.name} - {item.quantity}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mb-4" />
                {/* Price */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-yellow-600 bg-clip-text text-transparent">
                        ₹{Number(combo.price || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full">
                    Available
                  </span>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={() => handleAddToCart(combo)}
                  disabled={false}
                  className={`w-full flex items-center justify-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 bg-gradient-to-r from-orange-600 to-yellow-600 text-white hover:from-orange-700 hover:to-yellow-700 shadow-lg hover:shadow-xl`}
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>Add to Cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {!loading && filteredCombos.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No combos found in this category</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Combos;
