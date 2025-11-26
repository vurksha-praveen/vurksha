import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const CategoryNav = () => {
  const location = useLocation();
  
  const categories = [
    { name: 'All', path: '/products', param: '' },
    { name: 'Vegetables', path: '/products', param: '?category=vegetables' },
    { name: 'Fruits', path: '/products', param: '?category=fruits' },
    { name: 'Leafy Greens', path: '/products', param: '?category=leafy' },
    { name: 'Dairy', path: '/products', param: '?category=dairy' },
    { name: 'Combos', path: '/combos', param: '' },
    { name: 'Offers', path: '/offers', param: '' }
  ];

  const isActive = (category) => {
    if (category.name === 'All' && location.pathname === '/products' && !location.search) {
      return true;
    }
    if (category.name === 'Offers' && location.pathname === '/offers') {
      return true;
    }
    return location.search.includes(category.param.replace('?', ''));
  };

  return (
    <nav className="bg-white border-b border-gray-200 z-40">
      <div className="container-responsive">
        <div className="flex items-center justify-start overflow-x-auto scrollbar-hide py-2 xs:py-3 sm:py-4">
          <div className="flex items-center space-x-1 xs:space-x-2 sm:space-x-4 md:space-x-6 lg:space-x-8 min-w-max">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`${category.path}${category.param}`}
                className={`px-3 xs:px-4 sm:px-6 py-2 xs:py-2.5 sm:py-3 rounded-full text-sm xs:text-base font-medium transition-all duration-200 whitespace-nowrap ${
                  isActive(category)
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-primary-600 hover:bg-primary-50'
                }`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
      
      {/* Custom scrollbar styles */}
      <style>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </nav>
  );
};

export default CategoryNav;
