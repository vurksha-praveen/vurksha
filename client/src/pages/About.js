import React from 'react';
import { Truck, Shield, Heart, Users, Leaf, Award } from 'lucide-react';

const About = () => {
  const features = [
    {
      icon: <Truck className="h-8 w-8 text-green-600" />,
      title: 'Fast Delivery',
      description: 'Same-day delivery across Madanapalle with our efficient logistics network.'
    },
    {
      icon: <Shield className="h-8 w-8 text-green-600" />,
      title: 'Quality Assured',
      description: 'Every product is handpicked and quality-checked before delivery.'
    },
    {
      icon: <Heart className="h-8 w-8 text-green-600" />,
      title: 'Customer First',
      description: 'Your satisfaction is our priority. 100% money-back guarantee.'
    },
    {
      icon: <Users className="h-8 w-8 text-green-600" />,
      title: 'Supporting Farmers',
      description: 'Direct partnerships with local farmers for fair prices and fresh produce.'
    },
    {
      icon: <Leaf className="h-8 w-8 text-green-600" />,
      title: 'Organic Options',
      description: 'Wide selection of certified organic fruits and vegetables.'
    },
    {
      icon: <Award className="h-8 w-8 text-green-600" />,
      title: 'Trusted Brand',
      description: 'Serving Madanapalle with trust and reliability since our inception.'
    }
  ];

  const stats = [
    { number: '1,000+', label: 'Happy Customers' },
    { number: '50+', label: 'Local Farmers' },
    { number: '50+', label: 'Products' },
    { number: '99%', label: 'Customer Satisfaction' }
  ];

  const team = [
    {
      name: 'Praveen',
      role: 'Head of Operations & Technical Supporter',
      image: '/images/team/praveen.jpg',
      description: 'Ensuring smooth operations and timely deliveries across Madanapalle region.'
    },
    {
      name: 'Prakash Naidu',
      role: 'Co-Founder',
      image: '/images/team/prakash.jpg',
      description: 'Focused on farmer partnerships and supply chain management.'
    },
    {
      name: 'Nithish Yadav',
      role: 'Quality Manager',
      image: '/images/team/nithish.jpg',
      description: 'Maintaining the highest quality standards for all products and services.'
    },
    {
      name: 'Mohana',
      role: 'Co-Founder',
      image: '/images/team/mohana.jpg',
      description: 'Leading customer experience and community outreach initiatives.'
    },
    {
      name: 'Mahesh',
      role: 'Founder & CEO',
      image: '/images/team/mahesh.jpg',
      description: 'Passionate about connecting farmers directly with consumers and building sustainable food systems.'
    },
     {
      name: 'Purushotham',
      role: 'Product Manager & Investor ',
      image: '/images/team/purush.jpg',
      description: 'Leading product development and innovation to enhance customer experience and expand our product offerings.'
    }
   
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="heading-hero font-bold mb-6">
              About FreshMart
            </h1>
            <p className="text-fluid-xl text-green-100 max-w-3xl mx-auto">
              Bringing farm-fresh goodness to your doorstep in Madanapalle. 
              We believe in quality, freshness, and supporting our local farming community.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="heading-section font-bold text-gray-900 mb-6">
                Our Mission
              </h2>
              <p className="text-body-lg text-gray-600 mb-6">
                At vurksha, we're on a mission to revolutionize how people in Madanapalle 
                access fresh, quality groceries. We bridge the gap between local farmers and 
                consumers, ensuring everyone gets the freshest produce at fair prices.
              </p>
              <p className="text-body-lg text-gray-600 mb-6">
                Founded in 2025, we started with a simple idea: make fresh, healthy food 
                accessible to everyone while supporting our local farming community. Today, 
                we're proud to serve thousands of families across Madanapalle.
              </p>
              <div className="flex items-center space-x-4">
                <div className="bg-green-100 p-3 rounded-full">
                  <Leaf className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="heading-card font-semibold text-gray-900">Sustainable & Fresh</h3>
                  <p className="text-body text-gray-600">Committed to sustainable farming practices</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <img
                src="/uploads/about/fresh-vegetables.jpg"
                alt="Fresh vegetables from local farms"
                className="rounded-lg shadow-xl"
                onError={(e) => {
                  e.target.src = '/images/banners/fresh-vegetables.jpg';
                }}
              />
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-lg shadow-lg">
                <div className="text-fluid-2xl font-bold text-green-600">100%</div>
                <div className="text-body-sm text-gray-600">Fresh Guarantee</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="heading-section font-bold text-gray-900 mb-4">
              Our Impact
            </h2>
            <p className="text-body-lg text-gray-600">
              Numbers that reflect our commitment to the community
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-fluid-4xl font-bold text-green-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-body text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="heading-section font-bold text-gray-900 mb-4">
              Why Choose FreshMart?
            </h2>
            <p className="text-body-lg text-gray-600">
              We're more than just a grocery delivery service
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="heading-card font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-body text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="heading-section font-bold text-gray-900 mb-4">
              Meet Our Team
            </h2>
            <h3 className="heading-subsection">Board of the directors</h3>
            <p className="text-body-lg text-gray-600">
              The passionate people behind FreshMart
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-64 object-cover"
                  onError={(e) => {
                    e.target.src = '/images/team/team-member.svg';
                  }}
                />
                <div className="p-6">
                  <h3 className="heading-card font-semibold text-gray-900 mb-1">
                    {member.name}
                  </h3>
                  <p className="text-body font-medium text-green-600 mb-3">
                    {member.role}
                  </p>
                  <p className="text-body text-gray-600">
                    {member.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testing Team Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="heading-section font-bold text-gray-900 mb-4">
              Our Technical Team
            </h2>
            <p className="text-body-lg text-gray-600">
              Ensuring quality and excellence in every product
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: 'Praveen', image: 'praveen-qa.jpg' },
              
            ].map((member, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm p-6 text-center hover:shadow-md transition-shadow">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-green-100 overflow-hidden border-2 border-green-100">
                  <img 
                    src={`/images/team/${member.image}`}
                    alt={member.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextElementSibling.style.display = 'flex';
                    }}
                  />
                  <div className="w-full h-full flex items-center justify-center text-green-600 text-2xl font-bold" style={{ display: 'none' }}>
                    {member.name.charAt(0)}
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {member.name}
                </h3>
                <p className="text-sm text-gray-600">
                  Web Developer
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="heading-section font-bold text-gray-900 mb-4">
              Our Values
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="heading-card font-semibold text-gray-900 mb-2">
                Customer Care
              </h3>
              <p className="text-body text-gray-600">
                Every customer is family. We go above and beyond to ensure satisfaction.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="heading-card font-semibold text-gray-900 mb-2">
                Quality First
              </h3>
              <p className="text-body text-gray-600">
                We never compromise on quality. Every product meets our high standards.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="heading-card font-semibold text-gray-900 mb-2">
                Community Support
              </h3>
              <p className="text-body text-gray-600">
                Supporting local farmers and contributing to our community's growth.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-green-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="heading-section font-bold mb-4">
            Ready to Experience Fresh?
          </h2>
          <p className="text-fluid-xl mb-8 text-green-100">
            Join thousands of satisfied customers and start your fresh journey today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/register"
              className="bg-white text-green-600 px-8 py-4 rounded-lg btn-text font-semibold hover:bg-gray-100 transition-colors"
            >
              Start Shopping
            </a>
            <a
              href="/contact"
              className="border-2 border-white text-white px-8 py-4 rounded-lg btn-text font-semibold hover:bg-white hover:text-green-600 transition-colors"
            >
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
