// src/Components/PublicRoute.jsx
import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const PublicRoute = ({ children }) => {
  const { token } = useSelector((state) => state.auth);
  
  // If user is authenticated, redirect to dashboard
  if (token) {
    return <Navigate to="/" replace />;
  }
  
  // If user is not authenticated, show the public page (login/signup)
  return children;
};

export default PublicRoute;