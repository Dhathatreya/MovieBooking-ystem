import client from './client';
import type { Booking } from '../types';

export const bookSeats = async (showId: number, userId: number, seats: number[]): Promise<{ bookingId: number }> => {
    const response = await client.post(`/shows/${showId}/book`, { userId, seats });
    return response.data.data;
};

export const getBooking = async (bookingId: number): Promise<Booking> => {
    const response = await client.get(`/bookings/${bookingId}`);
    return response.data.data.booking;
};
