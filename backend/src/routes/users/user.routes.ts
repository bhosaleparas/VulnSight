import { Router } from "express";
import { register,login } from "../../controllers/users/users.controller.js";
import { authenticate } from "../../middleware/auth.js";


const router=Router()

router.post('/regitser',register);
router.post('/login',login);



export default router;