import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search, MessageCircle, Phone, Mail } from 'lucide-react';

const FAQ = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openItems, setOpenItems] = useState(new Set());

  // Default FAQs in case API is not available
  const defaultFaqs = [
    {
      id: 1,
      question: 'What are your delivery hours?',
      answer: 'We deliver from 7:00 AM to 9:00 PM, Monday through Sunday. Same-day delivery is available for orders placed before 6:00 PM.',
      category: 'Delivery'
    },
    {
      id: 2,
      question: 'What is your delivery area?',
      answer: 'We currently deliver within Madanapalle city limits and surrounding areas within a 15km radius. Check our delivery coverage during checkout.',
      category: 'Delivery'
    },
    {
      id: 3,
      question: 'How do I know if my products are fresh?',
      answer: 'All our products are sourced directly from local farms and suppliers. We have a strict quality check process and offer a 100% freshness guarantee.',
      category: 'Quality'
    },
    {
      id: 4,
      question: 'What payment methods do you accept?',
      answer: 'We accept cash on delivery, UPI payments (Google Pay, PhonePe, Paytm), debit/credit cards, and net banking.',
      category: 'Payment'
    },
    {
      id: 5,
      question: 'Can I return products if I\'m not satisfied?',
      answer: 'Yes! We offer a 24-hour return policy for fresh produce and 7-day return policy for packaged goods. Contact our support team for returns.',
      category: 'Returns'
    },
    {
      id: 6,
      question: 'Do you offer organic products?',
      answer: 'Yes, we have a dedicated organic section with certified organic fruits, vegetables, and other products. Look for the "Organic" badge.',
      category: 'Products'
    },
    {
      id: 7,
      question: 'How can I track my order?',
      answer: 'Once your order is confirmed, you\'ll receive SMS updates and can track your order in real-time through our website or app.',
      category: 'Orders'
    },
    {
      id: 8,
      question: 'What is the minimum order value for delivery?',
      answer: 'Our minimum order value is ₹200. Orders above ₹500 qualify for free delivery within our standard delivery areas.',
      category: 'Orders'
    },
    {
      id: 9,
      question: 'Do you have a mobile app?',
      answer: 'Yes! Download our mobile app from Google Play Store or Apple App Store for a better shopping experience and exclusive app-only offers.',
      category: 'General'
    },
    {
      id: 10,
      question: 'How do I contact customer support?',
      answer: 'You can reach us via phone at +91 7569225145, email at farmers2customer2@gmail.com, or WhatsApp. Our support team is available 7 AM to 9 PM.',
      category: 'Support'
    }
  ];

  const [faqs] = useState(defaultFaqs);

  const categories = ['All', ...new Set(faqs.map(faq => faq.category))];

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleItem = (id) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-green-100 mb-8">
            Find answers to common questions about our services, delivery, and products
          </p>
          
          {/* Search Bar */}
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-300"
            />
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-green-50 hover:text-green-600'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq) => (
              <div
                key={faq.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
              >
                <button
                  onClick={() => toggleItem(faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {faq.question}
                    </h3>
                    <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      {faq.category}
                    </span>
                  </div>
                  {openItems.has(faq.id) ? (
                    <ChevronUp className="h-5 w-5 text-gray-500 flex-shrink-0 ml-4" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500 flex-shrink-0 ml-4" />
                  )}
                </button>
                
                {openItems.has(faq.id) && (
                  <div className="px-6 pb-4">
                    <div className="border-t border-gray-200 pt-4">
                      <p className="text-gray-600 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No FAQs found
              </h3>
              <p className="text-gray-600">
                Try adjusting your search or category filter
              </p>
            </div>
          )}
        </div>

        {/* Contact Support Section */}
        <div className="mt-16 bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Still have questions?
            </h2>
            <p className="text-gray-600 mb-8">
              Our support team is here to help you with any questions or concerns
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Phone className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Call Us</h3>
                <p className="text-gray-600 text-sm">+91 7569225145</p>
                <p className="text-gray-500 text-xs">7 AM - 9 PM</p>
              </div>
              
              <div className="text-center">
                <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Mail className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Email Us</h3>
                <p className="text-gray-600 text-sm">farmers2customer2@gmail.com</p>
                <p className="text-gray-500 text-xs">24/7 Support</p>
              </div>
              
              <div className="text-center">
                <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <MessageCircle className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">WhatsApp</h3>
                <p className="text-gray-600 text-sm">+91 7569225145</p>
                <p className="text-gray-500 text-xs">Quick Response</p>
              </div>
            </div>
            
            <div className="mt-8">
              <a
                href="/contact"
                className="btn-primary inline-flex items-center"
              >
                <MessageCircle className="h-5 w-5 mr-2" />
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
