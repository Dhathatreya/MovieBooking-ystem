import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError";
import { Role } from "@prisma/client";

// Extend Express Request interface to include user
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                role: Role;
            };
        }
    }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    // 1. Skip OPTIONS preflight requests
    if (req.method === "OPTIONS") {
        return next();
    }

    try {
        // 2. Extract token from Authorization header or x-access-token
        let token: string | undefined;

        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.split(" ")[1];
        } else if (req.headers["x-access-token"]) {
            // Handle x-access-token header
            const xToken = req.headers["x-access-token"];
            if (Array.isArray(xToken)) {
                token = xToken[0];
            } else {
                token = xToken;
            }
        }

        if (!token) {
            throw new AppError("No token provided", 401);
        }

        // 3. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret") as { id: number; role: Role };

        req.user = { id: decoded.id, role: decoded.role };
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            next(new AppError("Invalid token", 401));
        } else {
            next(error);
        }
    }
};

export const authorize = (allowedRoles: Role[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError("Not authenticated", 401));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(new AppError("You do not have permission to perform this action", 403));
        }

        next();
    };
};
