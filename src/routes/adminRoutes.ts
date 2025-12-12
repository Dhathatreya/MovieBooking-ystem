import express from "express";
import { createShow, getShows, deleteShow } from "../controllers/adminController";
import { authenticate, authorize } from "../middleware/authMiddleware";
import { Role } from "@prisma/client";

const router = express.Router();

router.use(authenticate);
router.use(authorize([Role.ADMIN]));

router.post("/shows", createShow);
router.get("/shows", getShows);
router.delete("/shows/:id", deleteShow);

export default router;
