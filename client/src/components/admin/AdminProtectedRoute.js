import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import useAuthStore from '../../store/authStore';

const AdminProtectedRoute = ({ children, requiredRole = 'admin' }) => {
  const { user, isAuthenticated, refreshToken, logout } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        setIsLoading(true);

        // Check if user is authenticated
        if (!isAuthenticated || !user) {
          setIsAuthorized(false);
          setIsLoading(false);
          return;
        }

        // Check if user has required role
        const userRole = user.role || 'user';
        const hasRequiredRole = userRole === 'admin' || userRole === 'super_admin';

        if (!hasRequiredRole) {
          toast.error('Access denied. Admin privileges required.');
          setIsAuthorized(false);
          setIsLoading(false);
          return;
        }

        // Check token expiry and refresh if needed
        const token = localStorage.getItem('token');
        if (token) {
          try {
            // Decode JWT to check expiry (basic check)
            const payload = JSON.parse(atob(token.split('.')[1]));
            const tokenExpiry = payload.exp * 1000; // Convert to milliseconds
            const now = Date.now();
            const timeUntilExpiry = tokenExpiry - now;

            // Refresh token if it expires in less than 5 minutes
            if (timeUntilExpiry < 5 * 60 * 1000) {
              try {
                await refreshToken();
              } catch (error) {
                console.error('Token refresh failed:', error);
                toast.error('Session expired. Please login again.');
                logout();
                setIsAuthorized(false);
                setIsLoading(false);
                return;
              }
            }
          } catch (error) {
            console.error('Token parsing failed:', error);
            // If token is invalid, logout
            logout();
            setIsAuthorized(false);
            setIsLoading(false);
            return;
          }
        }

        setIsAuthorized(true);
      } catch (error) {
        console.error('Auth check failed:', error);
        toast.error('Authentication error. Please login again.');
        logout();
        setIsAuthorized(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();

    // Set up session timeout (30 minutes)
    const sessionTimeout = setTimeout(() => {
      toast.error('Session expired due to inactivity.');
      logout();
    }, 30 * 60 * 1000);

    // Clear timeout on component unmount
    return () => clearTimeout(sessionTimeout);
  }, [isAuthenticated, user, refreshToken, logout, requiredRole]);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authorized
  if (!isAuthorized) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Render protected content
  return children;
};

export default AdminProtectedRoute;
