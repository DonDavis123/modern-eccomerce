import express from "express";
import {blockUser} from "../controllers/admin/userController/userblock.js"
import {unblockUser} from '../controllers/admin/userController/userunblock.js'
import{protect,admin} from "../middleware/Authmiddleware.js"


const router = express.Router();



//CRUD

router.put("/blockuser",protect,admin,blockUser);
router.put("/unblockuser",protect,admin,unblockUser);






export default router;