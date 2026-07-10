import express from "express";
import {addAddress,updateAddress,getAddresses,deleteAddress} from "../controllers/user/userAddressHandle/addressController.js"
import {protect} from "../middleware/Authmiddleware.js"





const router = express.Router();

router.post('/addaddress', protect, addAddress)
router.put('/updateaddress/:id',protect, updateAddress)
router.get('/getaddresses',protect, getAddresses)
router.delete('/deleteaddress/:id',protect,deleteAddress)


export default router;