import React from 'react';
import { useForm } from 'react-hook-form';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const Contact = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm();

  const onSubmit = async (data) => {
    // Simulate form submission
    try {
      // In a real app, you'd send this to your backend
      console.log('Contact form data:', data);
      toast.success('Message sent successfully! We\'ll get back to you soon.');
      reset();
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
    }
  };

  const contactInfo = [
    {
      icon: <MapPin className="h-6 w-6 text-green-600" />,
      title: 'Visit Our Store',
      details: [
        '',
        'Madanapalle, Andhra Pradesh',
        'PIN: 517325'
      ]
    },
    {
      icon: <Phone className="h-6 w-6 text-green-600" />,
      title: 'Call Us',
      details: [
        '+91 8500620504',
        'Mon-Sat: 6 AM - 9 PM'
      ]
    },
    {
      icon: <Mail className="h-6 w-6 text-green-600" />,
      title: 'Email Us',
      details: [
        'vurksha@gmail.com',
        'farmars2customer2@gmail.com'
      ]
    },
    {
      icon: <Clock className="h-6 w-6 text-green-600" />,
      title: 'Delivery Hours',
      details: [
        'Mon-Sat: 6 AM - 9 PM',
        'Sunday: 7 AM - 8 PM',
        'Same day delivery available'
      ]
    }
  ];

  const faqs = [
    {
      question: 'What is the minimum order amount for free delivery?',
      answer: 'We offer free delivery on orders above ₹500. For orders below ₹500, a delivery charge of ₹50 applies.'
    },
    {
      question: 'How fresh are your products?',
      answer: 'All our products are sourced directly from local farms and delivered within 24 hours of harvest. We guarantee freshness or your money back.'
    },
    {
      question: 'Do you deliver to all areas in Madanapalle?',
      answer: 'Yes, we deliver to all areas within Madanapalle city limits. Delivery usually takes 2-4 hours during business hours.'
    },
    {
      question: 'Can I return products if I\'m not satisfied?',
      answer: 'Absolutely! We have a 100% satisfaction guarantee. If you\'re not happy with any product, contact us within 24 hours for a full refund.'
    },
    {
      question: 'Do you have organic products?',
      answer: 'Yes, we have a wide selection of certified organic fruits and vegetables. Look for the 🌱 Organic badge on product listings.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="heading-hero font-bold mb-4">
            Get in Touch
          </h1>
          <p className="text-fluid-xl text-green-100 max-w-2xl mx-auto">
            Have questions about our products or services? We're here to help! 
            Reach out to us anytime.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Contact Form */}
          <div>
            <h2 className="heading-section font-bold text-gray-900 mb-6">
              Send us a Message
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="firstName" className="block label-text font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <input
                    {...register('firstName', { required: 'First name is required' })}
                    type="text"
                    className={`input-field ${errors.firstName ? 'input-error' : ''}`}
                    placeholder="Your first name"
                  />
                  {errors.firstName && (
                    <p className="mt-1 error-text text-red-600">{errors.firstName.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="lastName" className="block label-text font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    {...register('lastName', { required: 'Last name is required' })}
                    type="text"
                    className={`input-field ${errors.lastName ? 'input-error' : ''}`}
                    placeholder="Your last name"
                  />
                  {errors.lastName && (
                    <p className="mt-1 error-text text-red-600">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block label-text font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                      message: 'Please enter a valid email address'
                    }
                  })}
                  type="email"
                  className={`input-field ${errors.email ? 'input-error' : ''}`}
                  placeholder="your.email@example.com"
                />
                {errors.email && (
                  <p className="mt-1 error-text text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block label-text font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  {...register('phone', {
                    pattern: {
                      value: /^[6-9]\d{9}$/,
                      message: 'Please enter a valid Indian phone number'
                    }
                  })}
                  type="tel"
                  className={`input-field ${errors.phone ? 'input-error' : ''}`}
                  placeholder="Your phone number"
                />
                {errors.phone && (
                  <p className="mt-1 error-text text-red-600">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="subject" className="block label-text font-medium text-gray-700 mb-1">
                  Subject *
                </label>
                <select
                  {...register('subject', { required: 'Please select a subject' })}
                  className={`input-field ${errors.subject ? 'input-error' : ''}`}
                >
                  <option value="">Select a subject</option>
                  <option value="general">General Inquiry</option>
                  <option value="order">Order Related</option>
                  <option value="delivery">Delivery Issue</option>
                  <option value="quality">Product Quality</option>
                  <option value="partnership">Partnership</option>
                  <option value="feedback">Feedback</option>
                </select>
                {errors.subject && (
                  <p className="mt-1 error-text text-red-600">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="message" className="block label-text font-medium text-gray-700 mb-1">
                  Message *
                </label>
                <textarea
                  {...register('message', {
                    required: 'Message is required',
                    minLength: {
                      value: 10,
                      message: 'Message must be at least 10 characters long'
                    }
                  })}
                  rows={5}
                  className={`input-field resize-none ${errors.message ? 'input-error' : ''}`}
                  placeholder="Tell us how we can help you..."
                />
                {errors.message && (
                  <p className="mt-1 error-text text-red-600">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-green-600 text-white py-3 px-6 rounded-lg btn-text font-medium hover:bg-green-700 transition-colors flex items-center justify-center"
              >
                <Send className="h-5 w-5 mr-2" />
                Send Message
              </button>
            </form>
          </div>

          {/* Contact Information */}
          <div>
            <h2 className="heading-section font-bold text-gray-900 mb-6">
              Contact Information
            </h2>
            <div className="space-y-6 mb-8">
              {contactInfo.map((info, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0 bg-green-100 p-3 rounded-lg">
                    {info.icon}
                  </div>
                  <div>
                    <h3 className="heading-card font-semibold text-gray-900 mb-1">
                      {info.title}
                    </h3>
                    {info.details.map((detail, idx) => (
                      <p key={idx} className="text-body text-gray-600">
                        {detail}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Map Placeholder */}
            <div className="bg-gray-200 rounded-lg h-64 flex items-center justify-center mb-8">
              <div className="text-center text-gray-500">
                <MapPin className="h-12 w-12 mx-auto mb-2" />
                <p className="text-body">Interactive Map</p>
                <p className="text-body-sm">Madanapalle</p>
              </div>
            </div>

            {/* Business Hours */}
            <div className="bg-green-50 rounded-lg p-6">
              <h3 className="heading-card font-semibold text-gray-900 mb-4">
                Business Hours
              </h3>
              <div className="space-y-2 text-body text-gray-600">
                <div className="flex justify-between">
                  <span>Monday - Saturday</span>
                  <span>6:00 AM - 9:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Sunday</span>
                  <span>7:00 AM - 8:00 PM</span>
                </div>
                <div className="border-t border-green-200 pt-2 mt-4">
                  <p className="text-body-sm text-green-700">
                    📞 24/7 Customer Support Available
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="heading-section font-bold text-gray-900 text-center mb-12">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="heading-card font-semibold text-gray-900 mb-3">
                  {faq.question}
                </h3>
                <p className="text-body text-gray-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="mt-16 bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <h3 className="heading-card font-semibold text-red-800 mb-2">
            Emergency or Urgent Issues?
          </h3>
          <p className="text-body text-red-700 mb-4">
            For urgent delivery issues or quality concerns, call us immediately:
          </p>
          <a
            href="tel:+918500620504"
            className="inline-flex items-center bg-red-600 text-white px-6 py-3 rounded-lg btn-text font-medium hover:bg-red-700 transition-colors"
          >
            <Phone className="h-5 w-5 mr-2" />
            +91 8500620504
          </a>
        </div>
      </div>
    </div>
  );
};

export default Contact;
