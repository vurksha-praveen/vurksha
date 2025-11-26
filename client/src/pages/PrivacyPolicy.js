import React from 'react';
import { Shield, Eye, Lock, Database, UserCheck, Settings } from 'lucide-react';

const PrivacyPolicy = () => {
  const dataTypes = [
    {
      icon: <UserCheck className="h-6 w-6" />,
      title: 'Personal Information',
      items: ['Name, email, phone number', 'Delivery address', 'Date of birth (optional)', 'Profile preferences']
    },
    {
      icon: <Database className="h-6 w-6" />,
      title: 'Order Information',
      items: ['Purchase history', 'Product preferences', 'Delivery instructions', 'Payment methods']
    },
    {
      icon: <Settings className="h-6 w-6" />,
      title: 'Technical Data',
      items: ['Device information', 'IP address', 'Browser type', 'Usage analytics']
    }
  ];

  const usageReasons = [
    'Process and fulfill your grocery orders',
    'Communicate about orders, deliveries, and services',
    'Provide customer support and resolve issues',
    'Improve our products, services, and user experience',
    'Send promotional offers and updates (with consent)',
    'Comply with legal requirements and regulations',
    'Prevent fraud and ensure platform security'
  ];

  const rights = [
    {
      title: 'Access Your Data',
      description: 'Request a copy of all personal information we have about you'
    },
    {
      title: 'Correct Information',
      description: 'Update or correct any inaccurate personal information'
    },
    {
      title: 'Delete Your Data',
      description: 'Request deletion of your account and associated data'
    },
    {
      title: 'Data Portability',
      description: 'Receive your data in a structured, machine-readable format'
    },
    {
      title: 'Opt-out Marketing',
      description: 'Unsubscribe from promotional emails and notifications'
    },
    {
      title: 'Restrict Processing',
      description: 'Limit how we process your personal information'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Shield className="h-16 w-16 mx-auto mb-6 text-green-200" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Privacy Policy
          </h1>
          <p className="text-xl text-green-100">
            Your privacy matters to us. Learn how we protect and use your information.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Introduction */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Our Privacy Commitment
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed mb-4">
            At Madanapalle Fresh Mart, we are committed to protecting your privacy and ensuring 
            the security of your personal information. This Privacy Policy explains how we collect, 
            use, share, and protect your information when you use our services.
          </p>
          <p className="text-gray-600 leading-relaxed">
            We believe in transparency and want you to understand exactly how your data is handled. 
            By using our platform, you consent to the practices described in this policy.
          </p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-6">
            <div className="flex items-center">
              <Lock className="h-5 w-5 text-green-600 mr-2" />
              <span className="text-green-800 font-medium">
                Last updated: January 2024
              </span>
            </div>
          </div>
        </div>

        {/* Information We Collect */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Information We Collect
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dataTypes.map((type, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <div className="bg-green-100 p-2 rounded-lg mr-3">
                    <div className="text-green-600">
                      {type.icon}
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-900">{type.title}</h3>
                </div>
                <ul className="space-y-2">
                  {type.items.map((item, idx) => (
                    <li key={idx} className="flex items-start">
                      <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-2 flex-shrink-0"></div>
                      <span className="text-sm text-gray-600">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* How We Use Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            How We Use Your Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {usageReasons.map((reason, index) => (
              <div key={index} className="flex items-start">
                <div className="bg-green-100 p-1 rounded-full mr-3 mt-1">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                </div>
                <span className="text-gray-600">{reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Information Sharing */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            How We Share Information
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                We DO NOT sell or rent your personal information to third parties.
              </h3>
              <p className="text-gray-600 mb-4">
                We may share your information only in the following limited circumstances:
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Service Providers</h4>
                <p className="text-gray-600 text-sm">
                  Delivery partners receive only necessary details (name, address, phone) 
                  to complete your orders.
                </p>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Payment Processors</h4>
                <p className="text-gray-600 text-sm">
                  Secure payment information is shared with trusted payment gateways 
                  for transaction processing.
                </p>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Legal Requirements</h4>
                <p className="text-gray-600 text-sm">
                  Information may be disclosed when required by law, court orders, 
                  or government regulations.
                </p>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Business Transfers</h4>
                <p className="text-gray-600 text-sm">
                  In case of merger or acquisition, your information may be transferred 
                  with appropriate safeguards.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Data Security */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="bg-green-100 p-3 rounded-lg mr-4">
              <Lock className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Data Security Measures
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Technical Safeguards</h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3"></div>
                  SSL encryption for all data transmission
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3"></div>
                  Secure servers with regular security updates
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3"></div>
                  Encrypted storage of sensitive information
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3"></div>
                  Regular security audits and penetration testing
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Operational Safeguards</h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3"></div>
                  Limited access to personal information
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3"></div>
                  Employee training on data protection
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3"></div>
                  Multi-factor authentication for admin access
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3"></div>
                  Regular backup and disaster recovery procedures
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Your Rights */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Your Privacy Rights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {rights.map((right, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">{right.title}</h3>
                <p className="text-gray-600 text-sm">{right.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800 text-sm">
              <strong>How to exercise your rights:</strong> Contact our privacy team at 
              privacy@madanapallereshmart.com or call +91 9876543210. We'll respond within 30 days.
            </p>
          </div>
        </div>

        {/* Cookies and Tracking */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-4">
            <Eye className="h-6 w-6 text-green-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">
              Cookies and Tracking
            </h2>
          </div>
          <div className="space-y-4 text-gray-600">
            <p>
              We use cookies and similar technologies to improve your experience on our platform. 
              Cookies help us remember your preferences, analyze usage patterns, and provide 
              personalized content.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Essential Cookies</h4>
                <p className="text-sm text-gray-600">
                  Required for basic website functionality and security
                </p>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Analytics Cookies</h4>
                <p className="text-sm text-gray-600">
                  Help us understand how you use our platform
                </p>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Marketing Cookies</h4>
                <p className="text-sm text-gray-600">
                  Used to show relevant ads and measure campaign effectiveness
                </p>
              </div>
            </div>
            <p className="text-sm">
              You can control cookie settings through your browser preferences. Note that 
              disabling certain cookies may affect website functionality.
            </p>
          </div>
        </div>

        {/* Data Retention */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Data Retention
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              We retain your personal information only as long as necessary to provide our 
              services and comply with legal obligations.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Account Information</h4>
                <p className="text-sm">Retained while your account is active plus 3 years after closure</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Order History</h4>
                <p className="text-sm">Kept for 7 years for accounting and legal compliance</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Marketing Data</h4>
                <p className="text-sm">Deleted immediately upon unsubscribe request</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Support Communications</h4>
                <p className="text-sm">Retained for 2 years for quality and training purposes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">
            Privacy Questions or Concerns?
          </h2>
          <p className="text-gray-600 text-center mb-6">
            Our privacy team is here to help with any questions about how we handle your data.
          </p>
          <div className="text-center space-y-2">
            <p className="text-gray-700">
              <strong>Privacy Officer:</strong> privacy@madanapallereshmart.com
            </p>
            <p className="text-gray-700">
              <strong>Phone:</strong> +91 9876543210
            </p>
            <p className="text-gray-700">
              <strong>Address:</strong> Main Road, Madanapalle, Andhra Pradesh - 517325
            </p>
          </div>
          <div className="text-center mt-6">
            <a
              href="/contact"
              className="btn-primary inline-flex items-center"
            >
              <Shield className="h-5 w-5 mr-2" />
              Contact Privacy Team
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
