import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useShows } from '../context/ShowsContext';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { getShowSeats } from '../api/shows';
import type { Seat } from '../types';
import { SeatGrid } from '../components/SeatGrid';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const BookingPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { shows } = useShows();
    const { startBooking } = useBooking();

    const [seats, setSeats] = useState<Seat[]>([]);
    const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isBooking, setIsBooking] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const show = shows.find(s => s.id === Number(id));

    useEffect(() => {
        const fetchSeats = async () => {
            if (!id) return;
            try {
                const data = await getShowSeats(Number(id));
                setSeats(data);
            } catch (err: any) {
                setError('Failed to load seats');
            } finally {
                setIsLoading(false);
            }
        };

        fetchSeats();

        // Optional: Poll for seat updates every 5 seconds
        const interval = setInterval(fetchSeats, 5000);
        return () => clearInterval(interval);
    }, [id]);

    const handleToggleSeat = (seatId: number) => {
        setSelectedSeatIds(prev =>
            prev.includes(seatId)
                ? prev.filter(id => id !== seatId)
                : [...prev, seatId]
        );
    };

    const handleBooking = async () => {
        if (!user || !id) return;

        setIsBooking(true);
        setError(null);
        try {
            const bookingId = await startBooking(Number(id), user.id, selectedSeatIds);
            navigate(`/booking/status/${bookingId}`);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Booking failed');
            setIsBooking(false);
        }
    };

    if (!show && !isLoading) return <div className="text-center py-12 text-white">Show not found</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            {show && (
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">{show.name}</h1>
                    <p className="text-slate-400">
                        {new Date(show.startTime).toLocaleString()}
                    </p>
                </div>
            )}

            <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:flex-1">
                    <Card className="min-h-[500px] flex flex-col justify-center">
                        {isLoading ? (
                            <div className="text-center text-slate-400">Loading seats...</div>
                        ) : (
                            <SeatGrid
                                seats={seats}
                                selectedSeatIds={selectedSeatIds}
                                onToggleSeat={handleToggleSeat}
                            />
                        )}
                    </Card>
                </div>

                <div className="lg:w-80 space-y-4">
                    <Card>
                        <h3 className="text-xl font-bold text-white mb-4">Summary</h3>
                        <div className="flex justify-between text-slate-400 mb-2">
                            <span>Selected Seats</span>
                            <span className="text-white font-medium">{selectedSeatIds.length}</span>
                        </div>
                        {/* Price calculation could go here if seat prices exist */}

                        <div className="mt-8">
                            {error && <div className="text-red-500 text-sm mb-4">{error}</div>}

                            <Button
                                className="w-full"
                                onClick={handleBooking}
                                disabled={selectedSeatIds.length === 0 || isBooking}
                                isLoading={isBooking}
                            >
                                {isBooking ? 'Processing...' : 'Confirm Booking'}
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};
