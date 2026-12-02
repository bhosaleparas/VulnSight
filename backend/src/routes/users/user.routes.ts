import { Router } from "express";
import { register,login } from "../../controllers/users/users.controller.js";
import { authenticate } from "../../middleware/auth.js";


const router=Router()

router.post('/regitser',register);
router.post('/login',login);
// router.post('/create-project',authenticate,createproject);



export default router;