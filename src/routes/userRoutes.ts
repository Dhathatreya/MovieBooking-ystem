import express from "express";
import { getAvailableShows, getShowSeats, getBooking } from "../controllers/userController";
import { bookSeats } from "../controllers/bookingController";
import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

// Public routes
router.get("/shows", getAvailableShows);

// Protected routes
router.get("/shows/:id/seats", authenticate, getShowSeats);
router.get("/bookings/:id", authenticate, getBooking);
router.post("/shows/:id/book", authenticate, bookSeats);

export default router;
