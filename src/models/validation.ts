import { z } from "zod";

export const createShowSchema = z.object({
    name: z.string().min(1),
    startTime: z.string().datetime(), // Request expects ISO string
    totalSeats: z.number().int().positive(),
});

export const bookSeatsSchema = z.object({
    userId: z.number().int(),
    seats: z.array(z.number().int()).min(1),
});
