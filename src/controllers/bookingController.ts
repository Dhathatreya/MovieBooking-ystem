import { Request, Response, NextFunction } from "express";
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { bookSeatsSchema } from "../models/validation";
import { Prisma } from "@prisma/client";

export const bookSeats = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const showId = parseInt(req.params.id);
        if (isNaN(showId)) throw new AppError("Invalid show ID", 400);

        const { userId, seats: seatIds } = bookSeatsSchema.parse(req.body);

        // Start Transaction
        const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            // 1. Lock Seats using Raw SQL for consistency
            // Prisma doesn't support locking in findMany yet, so we use executeRaw or queryRaw
            // We convert seatIds to a format suitable for the raw query

            const seatsPlaceholders = seatIds.map((_, i) => `$${i + 2}`).join(",");

            // CAST IDs to integers to be safe, though validation ensures they are ints
            const seatsToLock: any[] = await tx.$queryRawUnsafe(
                `SELECT id, status, "showId" FROM "Seat" WHERE "showId" = $1 AND id IN (${seatsPlaceholders}) FOR UPDATE`,
                showId,
                ...seatIds
            );

            // 2. Validate all seats exist and belong to the show
            if (seatsToLock.length !== seatIds.length) {
                throw new AppError("One or more seats invalid or not found for this show", 400);
            }

            // 3. Check Availability
            const unavailableSeats = seatsToLock.filter((s: any) => s.status !== "AVAILABLE");
            if (unavailableSeats.length > 0) {
                throw new AppError(`Seats ${unavailableSeats.map((s: any) => s.id).join(",")} are no longer available`, 409);
            }

            // 4. Reserve Seats
            await tx.seat.updateMany({
                where: { id: { in: seatIds } },
                data: { status: "RESERVED" }
            });

            // 5. Create Booking (PENDING)
            const booking = await tx.booking.create({
                data: {
                    showId,
                    userId,
                    seats: seatIds,
                    status: "PENDING",
                    // Set expiry 5 minutes from now? Optional.
                }
            });

            return booking;
        }, {
            maxWait: 5000, // Wait for locks
            timeout: 10000
        });

        // 6. Mock Payment (Outside the DB lock transaction or inside? 
        // Usually outside if it takes time, but we need to ensure atomicity. 
        // Pattern: Reserve -> Commit -> Payment -> Confirm.
        // However, requirements say: "reserve seats and create booking record inside a single serializable/transactional flow"
        // AND "re-check availability... complete payment simulation step (mock) ... set seats to BOOKED".
        // If we keep the lock held during payment simulation, it kills concurrency for those rows (which is fine) but holds connection.
        // Let's implement the payment simulation AFTER the reservation commit, but ideally we should hold the seats. 
        // IF we commit as PENDING/RESERVED, we are safe.

        // Simulating Payment
        const paymentSuccess = true; // Mock

        if (paymentSuccess) {
            // Confirm Booking
            await prisma.$transaction([
                prisma.booking.update({
                    where: { id: result.id },
                    data: { status: "CONFIRMED" }
                }),
                prisma.seat.updateMany({
                    where: { id: { in: seatIds } },
                    data: { status: "BOOKED" }
                })
            ]);

            res.status(201).json({
                status: "success",
                data: {
                    bookingId: result.id,
                    status: "CONFIRMED"
                }
            });
        } else {
            // Rollback / Fail
            await prisma.$transaction([
                prisma.booking.update({
                    where: { id: result.id },
                    data: { status: "FAILED" }
                }),
                prisma.seat.updateMany({
                    where: { id: { in: seatIds } },
                    data: { status: "AVAILABLE" }
                })
            ]);
            throw new AppError("Payment failed", 402);
        }

    } catch (error) {
        next(error);
    }
};
