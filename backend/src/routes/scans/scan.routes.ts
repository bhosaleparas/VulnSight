import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { createScan } from "../../controllers/scans/scan.controller.js";

const router = Router();

router.use(authenticate);

router.post("/projects/:projectId/scans", createScan);

export default router;