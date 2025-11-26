import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setLoading(true);

    try {
      await api.post('/auth/forgot-password', { email });
      setEmailSent(true);
      toast.success('Password reset link sent to your email!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-6 xs:py-8 sm:py-12 px-3 xs:px-4 sm:px-6">
        <div className="max-w-xs xs:max-w-sm sm:max-w-md w-full bg-white rounded-xl xs:rounded-2xl shadow-2xl p-6 xs:p-7 sm:p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 xs:w-18 xs:h-18 sm:w-20 sm:h-20 bg-green-100 rounded-full mb-4 xs:mb-5 sm:mb-6">
            <CheckCircle className="w-10 h-10 xs:w-11 xs:h-11 sm:w-12 sm:h-12 text-green-600" />
          </div>
          <h2 className="text-xl xs:text-2xl sm:text-3xl font-bold text-gray-900 mb-3 xs:mb-4">Check Your Email</h2>
          <p className="text-sm xs:text-base text-gray-600 mb-4 xs:mb-5 sm:mb-6 leading-relaxed">
            We've sent a password reset link to <strong className="break-all">{email}</strong>
          </p>
          <p className="text-xs xs:text-sm text-gray-500 mb-6 xs:mb-7 sm:mb-8 leading-relaxed">
            Please check your inbox and click the link to reset your password. The link will expire in 1 hour.
          </p>
          <Link
            to="/login"
            className="inline-block w-full bg-primary-600 text-white px-4 xs:px-5 sm:px-6 py-2.5 xs:py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors text-sm xs:text-base"
            style={{minHeight: '44px'}}
          >
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-6 xs:py-8 sm:py-12 px-3 xs:px-4 sm:px-6">
      <div className="max-w-xs xs:max-w-sm sm:max-w-md w-full">
        {/* Back to Login */}
        <Link
          to="/login"
          className="inline-flex items-center text-primary-700 hover:text-primary-800 mb-4 xs:mb-5 sm:mb-6 transition-colors text-sm xs:text-base"
        >
          <ArrowLeft className="w-4 h-4 xs:w-5 xs:h-5 mr-2" />
          Back to Login
        </Link>

        <div className="bg-white rounded-xl xs:rounded-2xl shadow-2xl p-6 xs:p-7 sm:p-8">
          <div className="text-center mb-6 xs:mb-7 sm:mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 xs:w-15 xs:h-15 sm:w-16 sm:h-16 bg-primary-100 rounded-full mb-3 xs:mb-4">
              <Mail className="w-7 h-7 xs:w-7.5 xs:h-7.5 sm:w-8 sm:h-8 text-primary-600" />
            </div>
            <h2 className="text-xl xs:text-2xl sm:text-3xl font-bold text-gray-900 mb-2 xs:mb-3">Forgot Password?</h2>
            <p className="text-sm xs:text-base text-gray-600 leading-relaxed">
              No worries! Enter your email and we'll send you reset instructions.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-8 xs:pl-9 sm:pl-10 w-full px-3 xs:px-4 py-2.5 xs:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm xs:text-base"
                  placeholder="your.email@example.com"
                  style={{minHeight: '44px'}}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center px-4 xs:px-5 sm:px-6 py-2.5 xs:py-3 rounded-lg font-semibold text-white transition-all transform hover:scale-105 text-sm xs:text-base ${
                loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-primary-600 hover:bg-primary-700 shadow-lg hover:shadow-xl'
              }`}
              style={{minHeight: '44px'}}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Sending...
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Remember your password?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Additional Help */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Need help?{' '}
            <Link to="/contact" className="text-primary-600 hover:text-primary-700 font-semibold">
              Contact Support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
