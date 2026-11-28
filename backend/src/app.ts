import express from "express";
import cors from "cors";
import userRoutes from './routes/user/user.routes.js'
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    console.log("Hello World");
    res.json({
        message: "Backend server is running"
    });
});



//user routes
app.use('/api/users/',userRoutes);

export default app;