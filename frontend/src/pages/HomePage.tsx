import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useShows } from '../context/ShowsContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Calendar, Clock, Users } from 'lucide-react';

export const HomePage: React.FC = () => {
    const { shows, isLoading, error, refreshShows } = useShows();

    useEffect(() => {
        refreshShows();
    }, [refreshShows]);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold text-white">Now Showing</h1>
            </div>

            {isLoading ? (
                <div className="text-center text-slate-400 py-12">Loading shows...</div>
            ) : error ? (
                <div className="text-center text-red-500 py-12">{error}</div>
            ) : shows.length === 0 ? (
                <div className="text-center text-slate-400 py-12">No shows available at the moment.</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {shows.map((show) => (
                        <Card key={show.id} className="hover:border-primary/50 transition-colors group">
                            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors">
                                {show.name}
                            </h3>

                            <div className="space-y-2 mb-6">
                                <div className="flex items-center text-slate-400 text-sm">
                                    <Calendar className="w-4 h-4 mr-2" />
                                    {new Date(show.startTime).toLocaleDateString()}
                                </div>
                                <div className="flex items-center text-slate-400 text-sm">
                                    <Clock className="w-4 h-4 mr-2" />
                                    {new Date(show.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <div className="flex items-center text-slate-400 text-sm">
                                    <Users className="w-4 h-4 mr-2" />
                                    {show.availableSeats !== undefined ? (
                                        <span>{show.availableSeats} / {show.totalSeats} seats left</span>
                                    ) : (
                                        <span>{show.totalSeats} seats total</span>
                                    )}
                                </div>
                            </div>

                            <Link to={`/booking/${show.id}`}>
                                <Button className="w-full">
                                    Book Tickets
                                </Button>
                            </Link>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};
