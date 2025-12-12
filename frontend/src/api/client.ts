import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

const client = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to add auth token
client.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor to handle errors globally (optional but good practice)
client.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear token if unauthorized
            localStorage.removeItem('token');
            // Optionally redirect to login, but better handled in Context/Router
        }
        return Promise.reject(error);
    }
);

export default client;
