import React from 'react';
import { Truck, RefreshCw, Shield, Clock, Package, MapPin } from 'lucide-react';

export default function ShippingInfo() {
  const shippingMethods = [
    {
      icon: <Truck className="h-8 w-8 text-green-600" />,
      title: 'Standard Delivery',
      description: '3-5 business days',
      price: 'Free on orders above ₹499',
      minOrder: '₹499'
    },
    {
      icon: <Clock className="h-8 w-8 text-green-600" />,
      title: 'Express Delivery',
      description: '1-2 business days',
      price: '₹99',
      minOrder: '₹499'
    },
    {
      icon: <MapPin className="h-8 w-8 text-green-600" />,
      title: 'Store Pickup',
      description: 'Same day pickup',
      price: 'Free',
      minOrder: 'No minimum order'
    }
  ];

  const policies = [
    {
      icon: <RefreshCw className="h-6 w-6 text-green-600" />,
      title: 'Easy Returns',
      description: '7-day return policy for all products'
    },
    {
      icon: <Shield className="h-6 w-6 text-green-600" />,
      title: 'Quality Guarantee',
      description: '100% quality checked products'
    },
    {
      icon: <Package className="h-6 w-6 text-green-600" />,
      title: 'Careful Packaging',
      description: 'Eco-friendly and secure packaging'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Shipping & Delivery Information
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-500 sm:mt-4">
            Fast, reliable delivery to your doorstep
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* Shipping Methods */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Our Shipping Options
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {shippingMethods.map((method, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-green-50 mx-auto mb-4">
                  {method.icon}
                </div>
                <h3 className="text-lg font-semibold text-center text-gray-900 mb-2">
                  {method.title}
                </h3>
                <p className="text-gray-600 text-center mb-2">{method.description}</p>
                <p className="text-green-600 font-medium text-center">
                  {method.price}
                </p>
                <p className="text-sm text-gray-500 text-center mt-2">
                  Min. order: {method.minOrder}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Delivery Areas */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Delivery Areas
          </h2>
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">We currently deliver to:</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Madanapalle</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• All areas within city limits</li>
                    <li>• Surrounding villages (within 15km)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Piler (in Future )</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Town center</li>
                    <li>• Nearby villages (limited areas)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Punganur(In Future)</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Main town</li>
                    <li>• Select areas</li>
                  </ul>
                </div>
              </div>
              <p className="mt-4 text-sm text-gray-500">
                Don't see your area? Contact us to check if we can deliver to your location.
              </p>
            </div>
          </div>
        </section>

        {/* Shipping Policies */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Our Shipping Policies
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {policies.map((policy, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {policy.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">
                      {policy.title}
                    </h3>
                    <p className="mt-1 text-gray-600">
                      {policy.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Frequently Asked Questions
          </h2>
          <div className="bg-white rounded-lg shadow-sm overflow-hidden divide-y divide-gray-200">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                How can I track my order?
              </h3>
              <p className="text-gray-600">
                Once your order is shipped, you'll receive a tracking number via SMS and email. You can use this to track your order on our website or the courier's website.
              </p>
            </div>
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                What if I'm not available during delivery?
              </h3>
              <p className="text-gray-600">
                Our delivery team will attempt to contact you. If you're unavailable, we'll leave your order in a safe place or schedule a new delivery time.
              </p>
            </div>
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Do you offer same-day delivery?
              </h3>
              <p className="text-gray-600">
                Yes, we offer same-day delivery for orders placed before 11 AM. This service is available in select areas of Madanapalle.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
