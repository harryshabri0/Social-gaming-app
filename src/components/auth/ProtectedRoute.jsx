// src/components/auth/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, isAdminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // Tunggu sinkronisasi Firebase Harry selesai

  if (!user) return <Navigate to="/login" />;

  // Cek apakah ini rute khusus Admin Harry
  if (isAdminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  return children;
};