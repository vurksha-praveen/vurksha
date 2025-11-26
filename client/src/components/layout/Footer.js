import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook, Instagram, MessageCircle } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="w-full bg-gradient-to-br from-gray-900 via-gray-800 to-green-900 text-white animate-fadeInUp mt-auto">
      <div className="w-full max-w-screen-2xl mx-auto px-3 xs:px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16 py-6 xs:py-8 sm:py-10 md:py-12 lg:py-16">
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 xs:gap-6 sm:gap-8 md:gap-10 lg:gap-12">
          {/* Company Info */}
          <div className="animate-slideIn">
            <div className="flex items-center space-x-2 mb-4">
              <div className="gradient-primary text-white p-3 rounded-xl animate-glow hover-scale">
                <span className="text-xl font-bold">🌿</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold gradient-text">vurksha</h3>
                <p className="text-sm text-green-300 animate-fadeInUp">Madanapalle</p>
              </div>
            </div>
            <p className="text-gray-400 mb-4 text-sm xs:text-base leading-relaxed">
              Fresh vegetables, fruits, and dairy products delivered to your doorstep in Madanapalle. 
              Farm-fresh quality guaranteed!
            </p>
            <div className="flex flex-wrap gap-2 xs:gap-3 sm:gap-4">
              <a href="https://www.facebook.com/profile.php?id=61583494389960" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-400 smooth-transition hover-scale btn-ripple p-2 rounded-full">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="https://x.com/vurksha" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-400 smooth-transition hover-scale btn-ripple p-2 rounded-full">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
                </svg>
              </a>
              <a href="https://www.instagram.com/vurksha_f_c/?utm_source=ig_web_button_share_sheet" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-400 smooth-transition hover-scale btn-ripple p-2 rounded-full">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="https://wa.me/message/WBJOKLHN2QXUN1" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-400 smooth-transition hover-scale btn-ripple p-2 rounded-full">
                <MessageCircle className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="animate-slideIn xs:col-span-1 lg:col-span-1" style={{animationDelay: '0.2s'}}>
            <h4 className="text-base xs:text-lg font-semibold mb-3 xs:mb-4 gradient-text">Quick Links</h4>
            <ul className="space-y-2 xs:space-y-3">
              <li><Link to="/" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1 text-sm xs:text-base">🏠 Home</Link></li>
              <li><Link to="/products" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1 text-sm xs:text-base">🛒 Products</Link></li>
              <li><Link to="/about" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1 text-sm xs:text-base">ℹ️ About Us</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1 text-sm xs:text-base">📞 Contact</Link></li>
              <li><Link to="/faq" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1 text-sm xs:text-base">❓ FAQ</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="animate-slideIn xs:col-span-2 md:col-span-1 lg:col-span-1" style={{animationDelay: '0.4s'}}>
            <h4 className="text-base xs:text-lg font-semibold mb-3 xs:mb-4 gradient-text">Customer Service</h4>
            <ul className="space-y-2 xs:space-y-3">
              <li><Link to="/return-policy" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1 text-sm xs:text-base">↩️ Return Policy</Link></li>
              <li><Link to="/terms" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1 text-sm xs:text-base">📋 Terms & Conditions</Link></li>
              <li><Link to="/privacy" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1 text-sm xs:text-base">🔒 Privacy Policy</Link></li>
              <li><a href="/shipping-info" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1 text-sm xs:text-base">🚚 Shipping Info</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="animate-slideIn xs:col-span-2 lg:col-span-1" style={{animationDelay: '0.6s'}}>
            <h4 className="text-base xs:text-lg font-semibold mb-3 xs:mb-4 gradient-text">Contact Info</h4>
            <div className="space-y-3 xs:space-y-4">
              <div className="flex items-start space-x-2 xs:space-x-3 hover-lift smooth-transition p-2 rounded-lg">
                <MapPin className="h-4 w-4 xs:h-5 xs:w-5 text-green-400 mt-0.5 flex-shrink-0 animate-glow" />
                <div>
                  <p className="text-gray-300 text-sm xs:text-base leading-relaxed">
                     Madanapalle, Andhra Pradesh<br />
                    517325
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 xs:space-x-3 hover-lift smooth-transition p-2 rounded-lg">
                <Phone className="h-4 w-4 xs:h-5 xs:w-5 text-green-400 flex-shrink-0 animate-glow" />
                <p className="text-gray-300 text-sm xs:text-base"> +91 8500620504</p>
              </div>
              <div className="flex items-center space-x-2 xs:space-x-3 hover-lift smooth-transition p-2 rounded-lg">
                <Mail className="h-4 w-4 xs:h-5 xs:w-5 text-green-400 flex-shrink-0 animate-glow" />
                <p className="text-gray-300 text-sm xs:text-base break-all">vurksha@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-700 glass-effect">
        <div className="w-full max-w-screen-2xl mx-auto px-3 xs:px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16 py-4 xs:py-5 sm:py-6">
          <div className="flex flex-col xs:flex-row justify-between items-center animate-fadeInUp gap-3 xs:gap-4">
            <p className="text-gray-300 text-xs xs:text-sm gradient-text font-medium text-center xs:text-left">
              © 2025 Vurksha Madanapalle. All rights reserved. 
              Developed by Praveen
            </p>
            <div className="flex flex-wrap justify-center xs:justify-end gap-3 xs:gap-4 sm:gap-6">
              <a href="/terms" className="text-gray-400 hover:text-green-300 text-xs xs:text-sm smooth-transition hover-scale">
                Terms of Service
              </a>
              <a href="/shipping-info" className="text-gray-400 hover:text-green-300 text-xs xs:text-sm smooth-transition hover-scale">
                Shipping Info
              </a>
              <a href="/privacy" className="text-gray-400 hover:text-green-300 text-xs xs:text-sm smooth-transition hover-scale">
                Privacy Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
