import express from "express";
import {addProduct,updateProduct,deleteProduct} from "../controllers/admin/productController/productController.js"
import {protect,admin} from "../middleware/Authmiddleware.js"
import{getProducts} from "../controllers/user/userProductHandle/userProducts.js"






const router = express.Router();

router.post('/addproducts', protect, admin,addProduct)
router.patch('/updateproduct/:id', protect, admin,updateProduct)
router.delete('/deleteproduct/:id',protect,admin,deleteProduct)
router.get('/viewproduct',protect,getProducts)




export default router;