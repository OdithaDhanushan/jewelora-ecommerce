import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const token = localStorage.getItem('token');
    const location = useLocation();

    if (!token) {
        // Redirect to login page with return url
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check admin role if admin-only route
    if (adminOnly) {
        try {
            // Verify token is valid and get user info
            const decoded = jwtDecode(token);
            // Get user info from localStorage
            const userRole = localStorage.getItem('userRole');
            
            // Double check role from token if available
            if (userRole !== 'admin' && decoded.role !== 'admin') {
                return <Navigate to="/" replace />;
            }
        } catch (error) {
            // Invalid token
            localStorage.removeItem('token');
            localStorage.removeItem('userRole');
            return <Navigate to="/login" state={{ from: location }} replace />;
        }
    }

    return children;
};

export default ProtectedRoute;
