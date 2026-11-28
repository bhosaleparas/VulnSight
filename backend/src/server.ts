import "dotenv/config";
import app from "./app.js";
import { db } from "./prisma/db.js";


const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        const runtime = await db.connect();

        console.log("PostgreSQL connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();