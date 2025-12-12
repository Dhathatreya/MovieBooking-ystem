import client from './client';
import type { AuthResponse } from '../types';

export const login = async (email: string, password: string): Promise<AuthResponse> => {
    const response = await client.post('/auth/login', { email, password });
    return response.data;
};

export const register = async (name: string, email: string, password: string, role: 'USER' | 'ADMIN' = 'USER'): Promise<AuthResponse> => {
    const response = await client.post('/auth/register', { name, email, password, role });
    return response.data;
};
