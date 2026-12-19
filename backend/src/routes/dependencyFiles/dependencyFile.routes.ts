import {Router} from "express"
import { authenticate } from "../../middleware/auth.js";

import { uploadFile,listProjectFiles,getFileMetaData,deleteFile } from "../../controllers/dependencyFiles/dependencyFile.controller.js";

const router=Router();

router.use(authenticate);

router.post("/projects/:projectId/files",uploadFile);
router.get("/projects/:projectId/files",listProjectFiles);
router.get("/files/:fileId",getFileMetaData);
router.delete("/files/:fileId",deleteFile);


export default router;