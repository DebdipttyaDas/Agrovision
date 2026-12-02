import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { farmer, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07140e] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  return farmer ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
