import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';

export const RegisterPage: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);
        try {
            await register(name, email, password, isAdmin ? 'ADMIN' : 'USER');
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
            <Card className="w-full max-w-md">
                <h1 className="text-2xl font-bold text-white mb-6 text-center">Create Account</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Name"
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                    <Input
                        label="Email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                    <Input
                        label="Password"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        minLength={6}
                    />

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="admin"
                            className="rounded bg-surface border-white/10 text-primary focus:ring-primary"
                            checked={isAdmin}
                            onChange={e => setIsAdmin(e.target.checked)}
                        />
                        <label htmlFor="admin" className="text-sm text-slate-300">
                            Register as Admin (Demo only)
                        </label>
                    </div>

                    {error && <div className="text-red-500 text-sm text-center">{error}</div>}

                    <Button type="submit" className="w-full" isLoading={isLoading}>
                        Sign Up
                    </Button>
                </form>
                <div className="mt-4 text-center text-sm text-slate-400">
                    Already have an account? <Link to="/login" className="text-primary hover:text-primary-hover">Login</Link>
                </div>
            </Card>
        </div>
    );
};
