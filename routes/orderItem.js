import express from "express";

import {protect} from "../middleware/Authmiddleware.js"
import{createDirectOrder} from "../controllers/user/userOrderhandle/orderController.js"






const router = express.Router();

router.post('/addorder', protect,createDirectOrder)




export default router;