import React, { useEffect, useMemo, useState } from 'react';
import { Tag, Clock, Copy, Check, Sparkles, TrendingDown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useOfferStore from '../store/offerStore';

const Offers = () => {
  const [copiedCode, setCopiedCode] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { offers, loading, initOffers } = useOfferStore();

  useEffect(() => {
    initOffers();
  }, [initOffers]);

  const categories = useMemo(() => {
    const cats = Array.isArray(offers) ? offers.map(o => o.category).filter(Boolean) : [];
    return ['all', ...Array.from(new Set(cats))];
  }, [offers]);

  const filteredOffers = useMemo(() => {
    if (selectedCategory === 'all') return offers;
    return (offers || []).filter(o => o.category === selectedCategory);
  }, [offers, selectedCategory]);

  const featuredOffers = useMemo(() => (offers || []).slice(0, 3), [offers]);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success('Code copied to clipboard!');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-100 to-pink-100 rounded-full mb-4 animate-pulse">
            <Tag className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Special Offers
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Don't miss out on our amazing deals! Save big on fresh produce with exclusive offers.
          </p>
        </div>

        {/* Featured Offers Banner */}
        {!loading && featuredOffers.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Sparkles className="w-6 h-6 text-yellow-500 mr-2" />
              Featured Offers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredOffers.slice(0, 3).map((offer, index) => (
                <div
                  key={offer._id || offer.id}
                  className="relative bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl p-6 text-white shadow-2xl transform transition-all duration-500 hover:scale-105 animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="absolute top-4 right-4 bg-yellow-400 text-red-900 px-3 py-1 rounded-full text-sm font-bold animate-bounce">
                    {typeof offer.discountValue === 'number' ? `${offer.discountValue}% OFF` : 'Offer'}
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{offer.title}</h3>
                  {offer.subtitle && <p className="text-lg mb-4 opacity-90">{offer.subtitle}</p>}
                  <p className="mb-4 text-sm opacity-80">{offer.description}</p>
                  <div className="flex items-center justify-between bg-white/20 backdrop-blur-sm rounded-lg p-3">
                    <div>
                      <p className="text-xs opacity-75 mb-1">Promo Code</p>
                      {offer.code && <p className="font-mono font-bold text-lg">{offer.code}</p>}
                    </div>
                    <button
                      onClick={() => copyCode(offer.code || '')}
                      className="p-2 bg-white text-red-600 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      {offer.code && copiedCode === offer.code ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <Copy className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-white rounded-full shadow-lg p-2 space-x-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2 rounded-full font-medium transition-all transform hover:scale-105 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* All Offers */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse h-[220px]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredOffers.map((offer, index) => (
              <div
                key={offer._id || offer.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden transform transition-all duration-500 hover:shadow-2xl hover:scale-105 animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex flex-col md:flex-row">
                  {/* Image */}
                  <div className="relative md:w-1/3">
                    <img
                      src={offer.image || '/images/offers/default-offer.jpg'}
                      alt={offer.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = '/images/offers/default-offer.jpg';
                      }}
                    />
                    <div className="absolute top-4 left-4 bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-full font-bold shadow-lg flex items-center space-x-1">
                      <TrendingDown className="w-4 h-4" />
                      <span>
                        {offer.discountType === 'flat'
                          ? `₹${offer.discountValue} OFF`
                          : `${offer.discountValue}% OFF`}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">{offer.title}</h3>
                    {offer.subtitle && (
                      <p className="text-lg text-red-600 font-semibold mb-3">{offer.subtitle}</p>
                    )}
                    <p className="text-gray-600 mb-4">{offer.description}</p>

                    {/* Subscription details */}
                    {(offer.type === 'subscription' && (offer.price || offer.durationDays)) && (
                      <div className="mb-3 text-sm">
                        <span className="font-semibold text-red-600">₹{Number(offer.price || 0).toFixed(2)}</span>
                        {offer.durationDays ? (
                          <span className="text-gray-600"> • {offer.durationDays} days</span>
                        ) : null}
                      </div>
                    )}

                    {/* Validity */}
                    <div className="flex items-center text-sm text-gray-500 mb-4">
                      <Clock className="w-4 h-4 mr-2" />
                      <span>
                        Valid {offer.validFrom ? `from ${formatDate(offer.validFrom)}` : ''}
                        {offer.validTo ? ` until ${formatDate(offer.validTo)}` : ''}
                      </span>
                    </div>

                    {/* Promo Code */}
                    {offer.code && (
                      <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg p-4 mb-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-600 mb-1">Use Promo Code</p>
                            <p className="font-mono font-bold text-lg text-red-600">{offer.code}</p>
                          </div>
                          <button
                            onClick={() => copyCode(offer.code)}
                            className="px-4 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg hover:from-red-700 hover:to-pink-700 transition-all flex items-center space-x-2"
                          >
                            {copiedCode === offer.code ? (
                              <>
                                <Check className="w-4 h-4" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Terms */}
                    <details className="text-sm text-gray-600">
                      <summary className="cursor-pointer font-medium text-gray-700 hover:text-red-600">
                        Terms & Conditions
                      </summary>
                      {Array.isArray(offer.terms) && (
                        <ul className="mt-2 space-y-1 pl-4">
                          {offer.terms.map((term, idx) => (
                            <li key={idx} className="flex items-start">
                              <span className="w-1.5 h-1.5 bg-red-400 rounded-full mr-2 mt-1.5"></span>
                              {term}
                            </li>
                          ))}
                        </ul>
                      )}
                    </details>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredOffers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No offers found in this category</p>
          </div>
        )}

        {/* CTA */}
        <div className="mt-12 text-center bg-gradient-to-r from-red-600 to-pink-600 rounded-2xl p-8 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Save?</h2>
          <p className="text-lg mb-6 opacity-90">
            Start shopping now and apply these amazing offers at checkout!
          </p>
          <a
            href="/products"
            className="inline-block bg-white text-red-600 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
          >
            Shop Now
          </a>
        </div>
      </div>
    </div>
  );
};

export default Offers;
