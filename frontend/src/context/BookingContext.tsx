import React, { createContext, useContext, useState, type ReactNode } from 'react';
import * as bookingsApi from '../api/bookings';

interface BookingContextType {
    activeBookingId: number | null;
    bookingStatus: 'PENDING' | 'CONFIRMED' | 'FAILED' | null;
    startBooking: (showId: number, userId: number, seats: number[]) => Promise<number>;
    checkStatus: (bookingId: number) => Promise<void>;
    resetBooking: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [activeBookingId, setActiveBookingId] = useState<number | null>(null);
    const [bookingStatus, setBookingStatus] = useState<'PENDING' | 'CONFIRMED' | 'FAILED' | null>(null);

    const startBooking = async (showId: number, userId: number, seats: number[]) => {
        try {
            setBookingStatus('PENDING');
            const { bookingId } = await bookingsApi.bookSeats(showId, userId, seats);
            setActiveBookingId(bookingId);
            return bookingId;
        } catch (error) {
            setBookingStatus('FAILED');
            throw error;
        }
    };

    const checkStatus = async (bookingId: number) => {
        try {
            const booking = await bookingsApi.getBooking(bookingId);
            setBookingStatus(booking.status);
        } catch (error) {
            // If network error, might stay pending or unknown.
            // If 404, maybe failed.
            console.error("Failed to check status", error);
        }
    };

    const resetBooking = () => {
        setActiveBookingId(null);
        setBookingStatus(null);
    };

    return (
        <BookingContext.Provider value={{
            activeBookingId,
            bookingStatus,
            startBooking,
            checkStatus,
            resetBooking
        }}>
            {children}
        </BookingContext.Provider>
    );
};

export const useBooking = () => {
    const context = useContext(BookingContext);
    if (context === undefined) {
        throw new Error('useBooking must be used within a BookingProvider');
    }
    return context;
};
