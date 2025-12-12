import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { AppError } from "./utils/AppError";
import logger from "./utils/logger";
import adminRoutes from "./routes/adminRoutes";
import userRoutes from "./routes/userRoutes";
import authRoutes from "./routes/authRoutes";
import swaggerUi from "swagger-ui-express";
import yaml from "yamljs";
import path from "path";

const app = express();

const swaggerDocument = yaml.load(path.join(__dirname, "../openapi.yaml"));

// Middleware
app.use(helmet());
app.use(cors({
    origin: "*", // Allow all origins (you can restrict this to your frontend URL in production)
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-access-token"]
}));
app.use(express.json());
app.use(morgan("dev"));

// Docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.get("/health", (req, res) => {
    res.status(200).json({ status: "up" });
});

app.get("/", (req, res) => {
    res.status(200).json({ message: "Ticket Booking System API is running" });
});

app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/", userRoutes);

// 404 Handler
app.all("*", (req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    if (statusCode === 500) {
        logger.error(`Error: ${message}`, { stack: err.stack });
    }

    res.status(statusCode).json({
        status: "error",
        statusCode,
        message,
    });
});

export default app;
