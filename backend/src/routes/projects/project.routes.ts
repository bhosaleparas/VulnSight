import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { getUserProjects } from "../../controllers/projects/project.controller.js";
import { createproject } from "../../controllers/projects/project.controller.js";


const router = Router();

router.post("/create-project", authenticate, createproject);

router.get("/getall-projects", authenticate, getUserProjects);



export default router;