import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageSkeleton from './PageSkeleton';

export default function ProtectedRoute({ roles, redirectTo = '/olympiad/student/login', children }) {
  const { user, booting } = useAuth();
  if (booting) return <PageSkeleton rows={4} />;
  if (!user) return <Navigate to={redirectTo} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/olympiad" replace />;
  return children;
}