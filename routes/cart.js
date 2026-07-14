import express from "express";

import {protect} from "../middleware/Authmiddleware.js"
import{getProducts} from "../controllers/user/userProductHandle/userProducts.js"
import{addToCart,removeFromCart,getCart} from "../controllers/user/userCarthandle/cartContrller.js"






const router = express.Router();

router.post('/addcart', protect, addToCart)
router.delete('/cartdelete/:prodcutId',protect,removeFromCart)
router.get('/view',protect,getCart)



export default router;