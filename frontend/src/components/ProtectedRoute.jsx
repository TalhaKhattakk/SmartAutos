import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../hooks/useApp';

export function ProtectedRoute({ children, allowedRoles = [] }) {
  const { currentUser } = useApp();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0) {
    const hasRole = allowedRoles.some((r) => currentUser.roles.includes(r));
    if (!hasRole) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
}
