import React from 'react';
import { FileText, Shield, AlertTriangle, Clock } from 'lucide-react';

const TermsConditions = () => {
  const sections = [
    {
      title: 'Service Description',
      icon: <FileText className="h-6 w-6" />,
      content: [
        'Madanapalle Fresh Mart provides online grocery ordering and delivery services in Madanapalle and surrounding areas.',
        'Our platform connects customers with fresh produce from local farms and quality grocery items.',
        'Services include product browsing, online ordering, payment processing, and home delivery.',
        'We reserve the right to modify or discontinue services with reasonable notice.'
      ]
    },
    {
      title: 'User Accounts',
      icon: <Shield className="h-6 w-6" />,
      content: [
        'You must provide accurate and complete information when creating an account.',
        'You are responsible for maintaining the confidentiality of your account credentials.',
        'One account per person or household is permitted.',
        'You must notify us immediately of any unauthorized use of your account.',
        'We reserve the right to suspend or terminate accounts that violate these terms.'
      ]
    },
    {
      title: 'Orders and Payment',
      icon: <Clock className="h-6 w-6" />,
      content: [
        'All orders are subject to product availability and delivery area coverage.',
        'Prices displayed on our platform may change without prior notice.',
        'Payment must be completed before order confirmation and delivery.',
        'We accept cash on delivery, UPI payments, debit/credit cards, and net banking.',
        'Order cancellation is allowed before the order is dispatched from our facility.'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FileText className="h-16 w-16 mx-auto mb-6 text-green-200" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Terms & Conditions
          </h1>
          <p className="text-xl text-green-100">
            Please read these terms carefully before using our services
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Introduction */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Welcome to Vurksha
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed mb-4">
            These Terms and Conditions ("Terms") govern your use of the  vurksha 
            website and mobile application ("Platform") operated by vurksha ("we," "us," or "our").
          </p>
          <p className="text-gray-600 leading-relaxed">
            By accessing or using our Platform, you agree to be bound by these Terms. 
            If you disagree with any part of these terms, please do not use our services.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-blue-600 mr-2" />
              <span className="text-blue-800 font-medium">
                Last updated: November 2025
              </span>
            </div>
          </div>
        </div>

        {/* Main Sections */}
        {sections.map((section, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
            <div className="flex items-center mb-4">
              <div className="bg-green-100 p-2 rounded-lg mr-3">
                <div className="text-green-600">
                  {section.icon}
                </div>
              </div>
              <h2 className="text-xl font-bold text-gray-900">
                {index + 1}. {section.title}
              </h2>
            </div>
            <ul className="space-y-3">
              {section.content.map((item, idx) => (
                <li key={idx} className="flex items-start">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-600 leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Additional Terms */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            4. Delivery Terms
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              <strong>Delivery Areas:</strong> We currently deliver within Madanapalle city limits 
              and surrounding areas within a 15km radius. Delivery availability may vary based on location.
            </p>
            <p>
              <strong>Delivery Times:</strong> Delivery times are estimates and may vary due to weather, 
              traffic, or high demand. We operate from 7:00 AM to 9:00 PM, all days of the week.
            </p>
            <p>
              <strong>Delivery Requirements:</strong> Someone must be available to receive the order 
              at the specified delivery address. We may require ID verification for certain orders.
            </p>
            <p>
              <strong>Delivery Charges:</strong> Delivery charges apply as per current rates displayed 
              on the platform. Free delivery may be available for orders above specified amounts.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            5. Product Quality & Returns
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              <strong>Quality Assurance:</strong> We strive to provide fresh, quality products. 
              All items undergo quality checks before delivery.
            </p>
            <p>
              <strong>Natural Variations:</strong> Fresh produce may have natural variations in 
              size, color, and appearance. Such variations are normal and not grounds for return.
            </p>
            <p>
              <strong>Quality Issues:</strong> Report any quality issues within 24 hours of delivery 
              for fresh produce and 7 days for packaged goods.
            </p>
            <p>
              <strong>Return Policy:</strong> Returns are subject to our Return & Refund Policy. 
              Please refer to our dedicated return policy page for detailed information.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            6. User Responsibilities
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              <strong>Accurate Information:</strong> Provide accurate delivery address, contact 
              information, and payment details for successful order fulfillment.
            </p>
            <p>
              <strong>Prohibited Uses:</strong> Do not use our platform for any unlawful purpose 
              or in violation of these terms. Bulk ordering for commercial resale is prohibited.
            </p>
            <p>
              <strong>Account Security:</strong> Keep your login credentials secure and do not 
              share your account with others.
            </p>
            <p>
              <strong>Respectful Conduct:</strong> Treat our delivery personnel and customer 
              service team with respect and courtesy.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            7. Limitation of Liability
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              Our liability is limited to the value of the products purchased. We are not 
              responsible for indirect, incidental, or consequential damages arising from 
              the use of our services.
            </p>
            <p>
              We do not guarantee uninterrupted or error-free service and reserve the right 
              to modify or discontinue services temporarily or permanently.
            </p>
            <p>
              In case of disputes, the maximum liability shall not exceed the total amount 
              paid for the specific order in question.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            8. Privacy & Data Protection
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              Your privacy is important to us. Please review our Privacy Policy to understand 
              how we collect, use, and protect your personal information.
            </p>
            <p>
              We may use your information to process orders, communicate about services, 
              and improve our platform. We do not sell or rent personal information to third parties.
            </p>
            <p>
              You have the right to access, correct, or delete your personal information 
              subject to applicable laws and our privacy policy.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            9. Changes to Terms
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              We reserve the right to modify these Terms at any time. Changes will be 
              effective immediately upon posting on our platform.
            </p>
            <p>
              Continued use of our services after changes constitutes acceptance of the 
              updated terms. We recommend reviewing these terms periodically.
            </p>
            <p>
              For significant changes, we may provide additional notice through email 
              or platform notifications.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            10. Governing Law & Disputes
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              These Terms are governed by the laws of India. Any disputes arising from 
              these terms or use of our services shall be subject to the jurisdiction 
              of courts in Madanapalle, Andhra Pradesh.
            </p>
            <p>
              We encourage resolving disputes through direct communication with our 
              customer support team before pursuing legal action.
            </p>
            <p>
              If any provision of these Terms is found to be unenforceable, the remaining 
              provisions shall continue in full force and effect.
            </p>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">
            Questions About These Terms?
          </h2>
          <p className="text-gray-600 text-center mb-6">
            If you have any questions about these Terms & Conditions, please contact us:
          </p>
          <div className="text-center space-y-2">
            <p className="text-gray-700">
              <strong>Email:</strong> vurshka@gmail.com
            </p>
            <p className="text-gray-700">
              <strong>Phone:</strong> +91 9550199026
            </p>
            <p className="text-gray-700">
              <strong>Address:</strong> bangalore Road, Madanapalle, Andhra Pradesh - 517325
            </p>
          </div>
          <div className="text-center mt-6">
            <a
              href="/contact"
              className="btn-primary inline-flex items-center"
            >
              <FileText className="h-5 w-5 mr-2" />
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsConditions;
