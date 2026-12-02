import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const friendlyError = (code) => {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Incorrect email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'auth/not-admin':
      return 'This account does not have owner access.';
    default:
      return 'Could not sign in. Please try again.';
  }
};

const AdminLogin = () => {
  const { user, isAdmin, loading, login, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user && isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Enter your email above first, then click "Forgot password?".');
      return;
    }
    try {
      await resetPassword(email.trim());
    } catch {
      // Ignore errors so the page never reveals which emails have accounts.
    }
    setInfo('If an owner account exists for that email, a reset link has been sent.');
  };

  return (
    <div className='container mx-auto px-4 py-16 flex justify-center'>
      <div className='w-full max-w-md bg-white shadow-md rounded-lg p-8'>
        <h1 className='text-2xl font-bold text-center mb-2'>Owner Login</h1>
        <p className='text-center text-gray-500 mb-6'>Sign in to manage products.</p>

        <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
          <label className='flex flex-col gap-1'>
            <span className='text-sm font-semibold text-gray-600'>Email</span>
            <input
              type='email'
              autoComplete='username'
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:border-primary'
            />
          </label>

          <label className='flex flex-col gap-1'>
            <span className='text-sm font-semibold text-gray-600'>Password</span>
            <input
              type='password'
              autoComplete='current-password'
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className='border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:border-primary'
            />
          </label>

          {error && <p className='text-red-500 text-sm'>{error}</p>}
          {info && <p className='text-green-600 text-sm'>{info}</p>}

          <button
            type='submit'
            disabled={submitting}
            className='bg-gradient-to-r from-primary to-secondary text-white py-2 rounded-md font-semibold disabled:opacity-60'
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>

          <button
            type='button'
            onClick={handleReset}
            className='text-sm text-gray-500 hover:text-primary self-center'
          >
            Forgot password?
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
