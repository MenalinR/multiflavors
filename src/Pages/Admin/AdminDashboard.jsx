import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Owner dashboard. Product editing will be added here once products are
// moved from the hardcoded page files into Firestore.
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className='container mx-auto px-4 py-10'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8'>
        <div>
          <h1 className='text-3xl font-bold'>Owner Dashboard</h1>
          <p className='text-gray-500'>Signed in as {user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className='border border-gray-300 rounded-md px-4 py-2 hover:border-primary hover:text-primary self-start'
        >
          Log out
        </button>
      </div>

      <div className='bg-white shadow-md rounded-lg p-6'>
        <h2 className='text-xl font-semibold mb-2'>Products</h2>
        <p className='text-gray-500'>Product editing is coming soon.</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
