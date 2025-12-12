import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Ticket } from 'lucide-react';

export const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="border-b border-white/10 bg-background/50 backdrop-blur-2xl sticky top-0 z-50 supports-[backdrop-filter]:bg-background/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 text-primary font-bold text-xl hover:text-primary-hover transition-colors">
                    <Ticket className="w-6 h-6" />
                    <span>ShowTime</span>
                </Link>

                <div className="flex items-center gap-4">
                    {user ? (
                        <>
                            {user.role === 'ADMIN' && (
                                <Link to="/admin" className="text-slate-300 hover:text-white font-medium text-sm">
                                    Dashboard
                                </Link>
                            )}
                            <div className="h-4 w-px bg-slate-700 mx-2" />
                            <span className="text-slate-400 text-sm hidden sm:block">Hi, {user.name}</span>
                            <Button variant="ghost" className="text-sm px-3 py-1" onClick={handleLogout}>
                                Logout
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">
                                <Button variant="ghost" className="text-sm">Login</Button>
                            </Link>
                            <Link to="/register">
                                <Button variant="primary" className="text-sm">Sign Up</Button>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};
