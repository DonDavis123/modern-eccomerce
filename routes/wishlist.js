import express from "express";

import {addToWishlist,removeFromWishlist,getWishlist} from '../controllers/user/userWishlisthandle/wishlistController.js'
import{protect} from "../middleware/Authmiddleware.js"


const router = express.Router();



//CRUD

router.post("/addwishlist",protect,addToWishlist);
router.delete("/removewishlist/:productId",protect,removeFromWishlist)
router.get('/view',protect,getWishlist)







export default router;