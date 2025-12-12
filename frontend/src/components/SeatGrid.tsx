import React from 'react';
import type { Seat } from '../types';

import { twMerge } from 'tailwind-merge';

interface SeatGridProps {
    seats: Seat[];
    selectedSeatIds: number[];
    onToggleSeat: (seatId: number) => void;
}

export const SeatGrid: React.FC<SeatGridProps> = ({ seats, selectedSeatIds, onToggleSeat }) => {
    // Sort seats by row and number to ensure grid layout
    // Assuming seats have row 'A', 'B'... and number 1, 2...

    // Group seats by row
    const seatsByRow = seats.reduce((acc, seat) => {
        if (!acc[seat.row]) acc[seat.row] = [];
        acc[seat.row].push(seat);
        return acc;
    }, {} as Record<string, Seat[]>);

    const rows = Object.keys(seatsByRow).sort();

    return (
        <div className="w-full overflow-x-auto pb-4">
            <div className="min-w-max mx-auto space-y-2">
                <div className="w-2/3 mx-auto h-2 bg-primary/20 mb-8 rounded-full relative">
                    <div className="absolute -top-6 w-full text-center text-xs text-primary uppercase tracking-widest">
                        Screen
                    </div>
                </div>

                {rows.map((row) => (
                    <div key={row} className="flex items-center gap-2 justify-center">
                        <div className="w-6 text-slate-500 font-mono text-sm text-right">{row}</div>
                        <div className="flex gap-2">
                            {seatsByRow[row]
                                .sort((a, b) => a.number - b.number)
                                .map((seat) => {
                                    const isSelected = selectedSeatIds.includes(seat.id);
                                    const isAvailable = seat.status === 'AVAILABLE';
                                    const isBooked = seat.status === 'BOOKED';
                                    const isReserved = seat.status === 'RESERVED';

                                    return (
                                        <button
                                            key={seat.id}
                                            onClick={() => isAvailable ? onToggleSeat(seat.id) : null}
                                            disabled={!isAvailable}
                                            className={twMerge(
                                                "w-8 h-8 rounded-t-lg text-xs font-medium transition-all duration-200 transform",
                                                isAvailable && !isSelected && "bg-surface hover:bg-primary/50 hover:text-white text-slate-400",
                                                isSelected && "bg-primary text-white scale-110 shadow-lg shadow-primary/50",
                                                (isBooked || isReserved) && "bg-white/5 text-slate-600 cursor-not-allowed opacity-50",
                                            )}
                                            title={`Row ${seat.row}, Seat ${seat.number} - ${seat.status}`}
                                        >
                                            {seat.number}
                                        </button>
                                    );
                                })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-center gap-6 mt-8">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <div className="w-4 h-4 rounded-t-lg bg-surface"></div>
                    <span>Available</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <div className="w-4 h-4 rounded-t-lg bg-primary"></div>
                    <span>Selected</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <div className="w-4 h-4 rounded-t-lg bg-white/5 opacity-50"></div>
                    <span>Booked</span>
                </div>
            </div>
        </div>
    );
};
