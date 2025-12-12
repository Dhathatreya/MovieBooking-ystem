export interface User {
    id: number;
    name: string;
    email: string;
    role: 'USER' | 'ADMIN';
}

export interface AuthResponse {
    status: string;
    token: string;
    data: {
        user: User;
    };
}

export interface Show {
    id: number;
    name: string;
    startTime: string;
    totalSeats: number;
    availableSeats?: number;
}

export interface Seat {
    id: number;
    row: string;
    number: number;
    status: 'AVAILABLE' | 'RESERVED' | 'BOOKED';
    price?: number; // Optional, capable of being calculated on frontend if standard
}

export interface Booking {
    id: number;
    showId: number;
    userId: number;
    seats: number[]; // Array of Seat IDs
    status: 'PENDING' | 'CONFIRMED' | 'FAILED';
    createdAt: string;
}

export interface ApiError {
    status: string;
    message: string;
}
