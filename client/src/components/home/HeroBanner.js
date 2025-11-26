import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const HeroBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Responsive banner images - Admin can configure these
  const banners = [
    {
      id: 1,
      images: {
        mobile: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=768&h=400&fit=crop',
        tablet: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&h=600&fit=crop',
        desktop: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1920&h=600&fit=crop'
      },
      title: 'Fresh Organic Fruits & Vegetables',
      subtitle: 'Farm-fresh produce delivered to your doorstep',
      cta: 'Shop Now',
      link: '/products?category=fruits',
      bgColor: 'from-green-600 to-green-800'
    },
    {
      id: 2,
      images: {
        mobile: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=768&h=400&fit=crop',
        tablet: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1200&h=600&fit=crop',
        desktop: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1920&h=600&fit=crop'
      },
      title: 'Special Combo Offers',
      subtitle: 'Save up to 30% on combo packs',
      cta: 'View Combos',
      link: '/combos',
      bgColor: 'from-orange-600 to-orange-800'
    },
    {
      id: 3,
      images: {
        mobile: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=768&h=400&fit=crop',
        tablet: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=1200&h=600&fit=crop',
        desktop: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=1920&h=600&fit=crop'
      },
      title: 'Premium Dairy Products',
      subtitle: 'Fresh milk, paneer, and more from local farms',
      cta: 'Explore Dairy',
      link: '/products?category=dairy',
      bgColor: 'from-blue-600 to-blue-800'
    }
  ];

  // Auto-slide every 3 seconds
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, banners.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  return (
    <div className="relative w-full h-[400px] sm:h-[500px] md:h-[600px] lg:h-[700px] overflow-hidden bg-gray-900">
      {/* Slides */}
      <div className="relative h-full overflow-hidden">
        {banners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Responsive Background Images */}
            <picture className="w-full h-full">
              <source 
                media="(min-width: 1024px)" 
                srcSet={banner.images.desktop}
              />
              <source 
                media="(min-width: 768px)" 
                srcSet={banner.images.tablet}
              />
              <img
                src={banner.images.mobile}
                alt={banner.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/images/banners/default-banner.jpg';
                }}
              />
            </picture>
            {/* Content */}
            <div className="relative z-10 h-full flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-2xl">
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3 md:mb-4 animate-fade-in-up drop-shadow-lg">
                    {banner.title}
                  </h1>
                  <p className="text-lg sm:text-xl md:text-2xl text-white mb-6 md:mb-8 animate-fade-in-up animation-delay-200 drop-shadow-lg">
                    {banner.subtitle}
                  </p>
                  <a
                    href={banner.link}
                    className="inline-block bg-white text-gray-900 px-8 py-3 rounded-full font-semibold text-lg hover:bg-gray-100 transition-colors shadow-lg animate-fade-in-up animation-delay-400"
                  >
                    {banner.cta}
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 backdrop-blur-sm text-white p-2 rounded-full transition-all"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 backdrop-blur-sm text-white p-2 rounded-full transition-all"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              index === currentSlide
                ? 'bg-white w-8'
                : 'bg-white/50 hover:bg-white/75'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Auto-play indicator */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          className="bg-white/30 hover:bg-white/50 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm transition-all"
        >
          {isAutoPlaying ? 'Pause' : 'Play'}
        </button>
      </div>
    </div>
  );
};

export default HeroBanner;
