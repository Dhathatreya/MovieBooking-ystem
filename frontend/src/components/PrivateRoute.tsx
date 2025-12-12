import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface PrivateRouteProps {
    requiredRole?: 'USER' | 'ADMIN';
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ requiredRole }) => {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <div className="h-screen flex items-center justify-center bg-background text-white">Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && user.role !== requiredRole) {
        // Redirect to home if authorized but wrong role (e.g. user trying to access admin)
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default PrivateRoute;
