import express from "express";

import {viewUsers} from '../controllers/admin/userController/viewUser.js'
import{protect,admin} from "../middleware/Authmiddleware.js"


const router = express.Router();



//CRUD

router.get("/viewuser",protect,admin,viewUsers);







export default router;