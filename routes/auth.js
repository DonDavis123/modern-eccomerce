import express from "express";
import {register,login} from "../controllers/user/userAuth/authController.js"


const router = express.Router();



//CRUD

router.post("/register", register);
router.post("/login", login);

//router.put("/update/:id", updateUser);



export default router;