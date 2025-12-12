import { Request, Response, NextFunction } from "express";
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { createShowSchema } from "../models/validation";

export const createShow = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = createShowSchema.parse(req.body);

        const show = await prisma.show.create({
            data: {
                name: data.name,
                startTime: data.startTime,
                totalSeats: data.totalSeats,
                // Create seats
                seats: {
                    create: Array.from({ length: data.totalSeats }, (_, i) => ({
                        row: "A", // Simplified for now
                        number: i + 1,
                        status: "AVAILABLE",
                    })),
                },
            },
            include: {
                seats: true,
            }
        });

        res.status(201).json({
            status: "success",
            data: { show },
        });
    } catch (error) {
        next(error);
    }
};

export const getShows = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const shows = await prisma.show.findMany({
            include: {
                seats: {
                    select: { status: true }
                }
            }
        });

        // Formatting response to include availability count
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

export const deleteShow = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        console.log(`[AdminController] Attempting to delete show with ID: ${id}`);

        await prisma.show.delete({
            where: { id: parseInt(id) }
        });
        console.log(`[AdminController] Successfully deleted show with ID: ${id}`);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};
