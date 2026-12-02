import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Wraps owner-only pages. Sends anyone who is not a signed-in admin to the login page.
const ProtectedRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className='flex justify-center items-center py-24 text-gray-500'>
        Checking access…
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to='/admin/login' replace state={{ from: location.pathname }} />;
  }

  return children;
};

export default ProtectedRoute;
