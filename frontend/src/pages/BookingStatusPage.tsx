import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

export const BookingStatusPage: React.FC = () => {
    const { bookingId } = useParams<{ bookingId: string }>();
    const { bookingStatus, checkStatus, resetBooking } = useBooking();

    useEffect(() => {
        if (!bookingId) return;

        // Initial check
        checkStatus(Number(bookingId));

        // Poll if pending
        const interval = setInterval(() => {
            if (bookingStatus === 'PENDING' || bookingStatus === null) {
                checkStatus(Number(bookingId));
            }
        }, 2000);

        return () => clearInterval(interval);
    }, [bookingId, bookingStatus, checkStatus]);

    // Clean up on unmount or navigate away
    useEffect(() => {
        return () => resetBooking();
    }, [resetBooking]);

    const renderContent = () => {
        if (bookingStatus === 'CONFIRMED') {
            return (
                <div className="text-center">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Booking Confirmed!</h2>
                    <p className="text-slate-400 mb-8">Your seats have been successfully booked.</p>
                    <Link to="/">
                        <Button>Back to Home</Button>
                    </Link>
                </div>
            );
        }

        if (bookingStatus === 'FAILED') {
            return (
                <div className="text-center">
                    <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Booking Failed</h2>
                    <p className="text-slate-400 mb-8">
                        Sorry, something went wrong or the seats were taken.
                    </p>
                    <Link to="/">
                        <Button variant="secondary">Try Again</Button>
                    </Link>
                </div>
            );
        }

        return (
            <div className="text-center">
                <Loader className="w-16 h-16 text-indigo-500 mx-auto mb-4 animate-spin" />
                <h2 className="text-2xl font-bold text-white mb-2">Processing Booking...</h2>
                <p className="text-slate-400">Please wait while we confirm your seats.</p>
            </div>
        );
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
            <Card className="w-full max-w-md py-12">
                {renderContent()}
            </Card>
        </div>
    );
};
