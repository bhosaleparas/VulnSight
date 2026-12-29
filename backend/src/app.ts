import express from "express";
import cors from "cors";
import userRoutes from './routes/users/user.routes.js'
import projectRoutes from './routes/projects/project.routes.js'
import dependencyFileRoutes from './routes/dependencyFiles/dependencyFile.routes.js'
import scan from './routes/scans/scan.routes.js'
import vulnerabilityRoutes from "./routes/vulnerabilities/vulnerability.routes.js"


const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.get("/", (req, res) => {
    console.log("Hello World");
    res.json({
        message: "Backend server is running"
    });
});


//user routes
app.use('/api/users/',userRoutes);
app.use('/api/project/',projectRoutes);
app.use("/api", dependencyFileRoutes);
app.use("/api", scan);
app.use("/api", vulnerabilityRoutes);



export default app;