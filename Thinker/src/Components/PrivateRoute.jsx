// src/Components/PrivateRoute.jsx
import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  const { token } = useSelector((state) => state.auth);
  
  if (!token) {
    // If user is not authenticated, redirect to login page
    return <Navigate to="/login" replace />;
  }
  
  // If user is authenticated, show the protected component
  return children;
};

export default PrivateRoute;