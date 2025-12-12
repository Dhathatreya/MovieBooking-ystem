import React, { useState } from 'react';
import { useShows } from '../context/ShowsContext';
import { createShow } from '../api/shows';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card } from './ui/Card';

export const CreateShowForm: React.FC = () => {
    const { refreshShows } = useShows();
    const [name, setName] = useState('');
    const [startTime, setStartTime] = useState('');
    const [totalSeats, setTotalSeats] = useState<number>(100);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            // Ensure date is properly formatted if needed, but datetime-local usually gives 'YYYY-MM-DDTHH:mm'
            // Backend expects 'date-time' format (ISO). 'YYYY-MM-DDTHH:mm' is close, might need seconds.
            const formattedTime = new Date(startTime).toISOString();

            await createShow(name, formattedTime, totalSeats);
            await refreshShows();
            // Reset form
            setName('');
            setStartTime('');
            setTotalSeats(100);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create show');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">Create New Show</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Show Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. The Lion King"
                    required
                />
                <Input
                    label="Start Time"
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                />
                <Input
                    label="Total Seats"
                    type="number"
                    min={1}
                    max={100} // Assuming constraint or reasonable limit
                    value={totalSeats}
                    onChange={(e) => setTotalSeats(Number(e.target.value))}
                    required
                />

                {error && <div className="text-red-500 text-sm">{error}</div>}

                <Button type="submit" isLoading={isLoading} className="w-full">
                    Create Show
                </Button>
            </form>
        </Card>
    );
};
