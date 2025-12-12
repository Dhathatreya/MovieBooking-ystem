import app from "./app";
import logger from "./utils/logger";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});

process.on("unhandledRejection", (err: any) => {
    logger.error("UNHANDLED REJECTION! 💥 Shutting down...");
    logger.error(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});


// Forced restart for auth fix update
