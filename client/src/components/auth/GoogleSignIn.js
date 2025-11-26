import React, { useEffect } from 'react';
import { toast } from 'react-hot-toast';
import useAuthStore from '../../store/authStore';

const GoogleSignIn = ({ buttonText = 'Continue with Google', isSignUp = false }) => {
  const { loginWithGoogle, loading } = useAuthStore();

  useEffect(() => {
    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);

    // Initialize Google Sign-In
    script.onload = () => {
      window.google.accounts.id.initialize({
        client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
        callback: handleGoogleSignIn,
      });

      // Render the button
      try {
        window.google.accounts.id.renderButton(
          document.getElementById('googleSignInDiv'),
          { 
            type: 'standard',
            theme: 'outline',
            size: 'large',
            width: '100%',
            text: isSignUp ? 'signup_with' : 'signin_with',
            shape: 'rectangular',
            logo_alignment: 'left',
          }
        );
      } catch (error) {
        console.error('Error rendering Google button:', error);
      }
    };

    return () => {
      // Cleanup
      document.head.removeChild(script);
    };
  }, [isSignUp]);

  const handleGoogleSignIn = async (response) => {
    try {
      const result = await loginWithGoogle(response.credential);
      if (result.success) {
        toast.success(`Welcome${isSignUp ? ' to Vurksha' : ' back'}!`);
      } else {
        toast.error(result.error || 'Google sign in failed');
      }
    } catch (error) {
      console.error('Google sign in error:', error);
      toast.error('An error occurred during Google sign in');
    }
  };

  return (
    <div className="w-full">
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">Or continue with</span>
        </div>
      </div>
      
      <div id="googleSignInDiv" className="w-full"></div>
      
      {loading && (
        <div className="mt-4 text-center">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-600 mx-auto"></div>
        </div>
      )}
    </div>
  );
};

export default GoogleSignIn;
