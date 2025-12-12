import { Request, Response, NextFunction } from "express";
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";

export const getAvailableShows = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const shows = await prisma.show.findMany({
            include: {
                seats: {
                    select: { status: true }
                }
            }
        });

        const formatted = shows.map((s: any) => ({
            id: s.id,
            name: s.name,
            startTime: s.startTime,
            totalSeats: s.totalSeats,
            availableSeats: s.seats.filter((seat: any) => seat.status === 'AVAILABLE').length
        }));

        res.status(200).json({
            status: "success",
            data: { shows: formatted },
        });
    } catch (error) {
        next(error);
    }
};

export const getShowSeats = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const showId = parseInt(req.params.id);
        if (isNaN(showId)) throw new AppError("Invalid show ID", 400);

        const seats = await prisma.seat.findMany({
            where: { showId },
            orderBy: { number: 'asc' }
        });

        res.status(200).json({
            status: "success",
            data: { seats },
        });
    } catch (error) {
        next(error);
    }
};

export const getBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const bookingId = parseInt(req.params.id);
        if (isNaN(bookingId)) throw new AppError("Invalid booking ID", 400);

        const booking = await prisma.booking.findUnique({
            where: { id: bookingId }
        });

        if (!booking) throw new AppError("Booking not found", 404);

        res.status(200).json({
            status: "success",
            data: { booking }
        });
    } catch (error) {
        next(error);
    }
}
