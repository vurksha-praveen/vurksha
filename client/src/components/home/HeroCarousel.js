import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const HeroCarousel = () => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const banners = [
    {
      id: 1,
      desktop: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1920&h=600&fit=crop",
      tablet: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&h=600&fit=crop", 
      mobile: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=768&h=400&fit=crop",
      fallback: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&h=600&fit=crop",
      alt: "Fresh Organic Fruits Sale",
      title: "Fresh Organic Fruits",
      subtitle: "Up to 30% OFF on Premium Quality Fruits",
      cta: "Shop Now",
      link: "/products?category=fruits",
      overlay: true
    },
    {
      id: 2,
      desktop: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1920&h=600&fit=crop",
      tablet: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1200&h=600&fit=crop",
      mobile: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=768&h=400&fit=crop", 
      fallback: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1200&h=600&fit=crop",
      alt: "Farm Fresh Vegetables",
      title: "Farm Fresh Vegetables", 
      subtitle: "Direct from Farm to Your Table",
      cta: "Explore",
      link: "/products?category=vegetables",
      overlay: true
    },
    {
      id: 3,
      desktop: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=1920&h=600&fit=crop",
      tablet: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=1200&h=600&fit=crop",
      mobile: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=768&h=400&fit=crop",
      fallback: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=1200&h=600&fit=crop",
      alt: "Pure Dairy Products - Fresh Milk, Paneer & More",
      title: "🥛 Pure Dairy Products",
      subtitle: "Fresh Milk, Paneer, Curd & More - 100% Natural & Organic",
      cta: "Shop Dairy",
      link: "/products?category=dairy",
      overlay: true
    },
    {
      id: 4,
      desktop: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1920&h=600&fit=crop",
      tablet: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=600&fit=crop",
      mobile: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=768&h=400&fit=crop",
      fallback: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=600&fit=crop",
      alt: "Fresh Fruit & Vegetable Baskets",
      title: "🧺 Fresh Combo Baskets",
      subtitle: "Handpicked Fruit & Vegetable Combinations", 
      cta: "View Combos",
      link: "/combos",
      overlay: true
    }
  ];

  const getImageForScreen = (banner) => {
    if (windowWidth >= 1024) return banner.desktop;
    if (windowWidth >= 640) return banner.tablet;
    return banner.mobile;
  };

  return (
    <div className="relative w-full overflow-hidden mb-8">
      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        autoplay={{ 
          delay: 4000, 
          disableOnInteraction: false,
          pauseOnMouseEnter: true 
        }}
        pagination={{ 
          clickable: true,
          bulletClass: 'swiper-pagination-bullet',
          bulletActiveClass: 'swiper-pagination-bullet-active'
        }}
        navigation={{
          prevEl: '.custom-prev',
          nextEl: '.custom-next',
        }}
        loop={true}
        speed={800}
        effect="slide"
        className="w-full h-[250px] sm:h-[350px] md:h-[450px] lg:h-[500px] xl:h-[550px]"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner.id} className="relative">
            <div className="relative w-full h-full group">
              <img
                src={getImageForScreen(banner)}
                alt={banner.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading={banner.id === 1 ? "eager" : "lazy"}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = banner.fallback;
                }}
              />
              
              {banner.overlay && (
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent"></div>
              )}
              
              {/* Content Overlay */}
              <div className="absolute inset-0 flex items-center justify-start">
                <div className="text-white px-6 sm:px-12 lg:px-16 max-w-2xl">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-4 leading-tight">
                    {banner.title}
                  </h2>
                  <p className="text-sm sm:text-lg md:text-xl mb-4 sm:mb-6 opacity-90 leading-relaxed">
                    {banner.subtitle}
                  </p>
                  <a
                    href={banner.link}
                    className="inline-flex items-center bg-green-600 hover:bg-green-700 text-white font-semibold py-2 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg text-sm sm:text-base"
                  >
                    {banner.cta}
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Navigation Buttons */}
      <button className="custom-prev absolute left-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white text-gray-800 p-2 sm:p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 backdrop-blur-sm">
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>
      
      <button className="custom-next absolute right-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white text-gray-800 p-2 sm:p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 backdrop-blur-sm">
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      {/* Custom Pagination Styles */}
      <style>{`
        .swiper-pagination {
          bottom: 20px !important;
        }
        .swiper-pagination-bullet {
          width: 12px !important;
          height: 12px !important;
          background: rgba(255, 255, 255, 0.5) !important;
          opacity: 1 !important;
          margin: 0 6px !important;
          transition: all 0.3s ease !important;
        }
        .swiper-pagination-bullet-active {
          background: white !important;
          transform: scale(1.2) !important;
        }
        @media (max-width: 640px) {
          .swiper-pagination-bullet {
            width: 8px !important;
            height: 8px !important;
            margin: 0 4px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default HeroCarousel;
