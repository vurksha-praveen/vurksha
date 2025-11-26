import React from 'react';
import { RefreshCw, Clock, CheckCircle, AlertCircle, Phone, Mail } from 'lucide-react';

const ReturnPolicy = () => {
  const returnSteps = [
    {
      step: 1,
      title: 'Contact Us',
      description: 'Reach out to our customer support within the return window',
      icon: <Phone className="h-6 w-6" />
    },
    {
      step: 2,
      title: 'Provide Details',
      description: 'Share your order details and reason for return',
      icon: <AlertCircle className="h-6 w-6" />
    },
    {
      step: 3,
      title: 'Schedule Pickup',
      description: 'We\'ll arrange a convenient pickup time for you',
      icon: <Clock className="h-6 w-6" />
    },
    {
      step: 4,
      title: 'Get Refund',
      description: 'Receive your refund within 3-5 business days',
      icon: <CheckCircle className="h-6 w-6" />
    }
  ];

  const returnCategories = [
    {
      category: 'Fresh Produce',
      timeframe: '24 hours',
      conditions: [
        'Items must be in original condition',
        'Photo evidence may be required for quality issues',
        'Applicable for fruits, vegetables, and dairy products'
      ],
      color: 'green'
    },
    {
      category: 'Packaged Goods',
      timeframe: '7 days',
      conditions: [
        'Items must be unopened and in original packaging',
        'Perishable items cannot be returned after opening',
        'Non-perishable items in good condition'
      ],
      color: 'blue'
    },
    {
      category: 'Personal Care',
      timeframe: '7 days',
      conditions: [
        'Items must be unused and in original packaging',
        'Hygiene products cannot be returned once opened',
        'Original receipt required'
      ],
      color: 'purple'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <RefreshCw className="h-16 w-16 mx-auto mb-6 text-green-200" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Return & Refund Policy
          </h1>
          <p className="text-xl text-green-100">
            Your satisfaction is our priority. Easy returns and quick refunds guaranteed.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Overview */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Our Return Promise
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed mb-6">
            At Madanapalle Fresh Mart, we want you to be completely satisfied with your purchase. 
            If you're not happy with any item, we offer hassle-free returns and quick refunds 
            according to our policy below.
          </p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              <span className="text-green-800 font-medium">
                100% Money-back guarantee on quality issues
              </span>
            </div>
          </div>
        </div>

        {/* Return Categories */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Return Timeframes by Category
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {returnCategories.map((category, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-4 ${
                  category.color === 'green' ? 'bg-green-100 text-green-800' :
                  category.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                  'bg-purple-100 text-purple-800'
                }`}>
                  {category.category}
                </div>
                <div className="mb-4">
                  <span className="text-2xl font-bold text-gray-900">{category.timeframe}</span>
                  <span className="text-gray-600 ml-2">return window</span>
                </div>
                <ul className="space-y-2">
                  {category.conditions.map((condition, idx) => (
                    <li key={idx} className="flex items-start">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{condition}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Return Process */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            How to Return Items
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {returnSteps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <div className="text-green-600">
                    {step.icon}
                  </div>
                </div>
                <div className="bg-green-600 text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-3 text-sm font-bold">
                  {step.step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Policy */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Detailed Return Policy
          </h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Fresh Produce Returns
              </h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Fresh fruits and vegetables can be returned within 24 hours of delivery
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Items must be in original condition for quality assessment
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Photo evidence may be required for quality-related returns
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Dairy products and meat items follow the same 24-hour policy
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Packaged Goods Returns
              </h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Unopened packaged items can be returned within 7 days
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Items must be in original packaging with all labels intact
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Perishable items cannot be returned once opened
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Original receipt or order confirmation required
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Refund Process
              </h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Refunds are processed within 3-5 business days after return confirmation
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Amount will be credited to the original payment method
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  For cash on delivery orders, refund will be processed via bank transfer
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  Delivery charges are refundable only in case of quality issues
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Non-Returnable Items */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-red-900 mb-3 flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            Non-Returnable Items
          </h3>
          <ul className="space-y-2 text-red-800">
            <li>• Opened personal care and hygiene products</li>
            <li>• Customized or personalized items</li>
            <li>• Items damaged due to misuse or negligence</li>
            <li>• Perishable items past their return window</li>
            <li>• Items without original packaging or receipt</li>
          </ul>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Need Help with Returns?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="text-center">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Call Us</h3>
              <p className="text-gray-600">+91 9876543210</p>
              <p className="text-gray-500 text-sm">7 AM - 9 PM, All Days</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Email Us</h3>
              <p className="text-gray-600">returns@madanapallereshmart.com</p>
              <p className="text-gray-500 text-sm">24/7 Support</p>
            </div>
          </div>
          <div className="text-center mt-8">
            <a
              href="/contact"
              className="btn-primary inline-flex items-center"
            >
              <Mail className="h-5 w-5 mr-2" />
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnPolicy;
