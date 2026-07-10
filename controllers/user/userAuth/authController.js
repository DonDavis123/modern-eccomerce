import bcrypt from "bcryptjs";
import User from "../../../models/User.js";
import {generateToken} from '../../../utils/generatetoken.js';

export const register = async (req, res) => {
    try {
        console.log("req.body incoming - authController.js:7");
        console.log(req.body);

        const { name, email, password } = req.body;

        // 1. Check if the user already exists first
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        // 2. Pass the PLAIN TEXT password directly into User.create
        // The pre-save hook in your User.js model will handle the hashing automatically!
        const user = await User.create({
            name,
            email,
            password, // <-- No double hashing here anymore
        });

        // 3. Return clean data (Avoid returning the password field to the client)
        return res.status(201).json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        });

    } catch (error) {
        console.error("❌ Error in register controller: - authController.js:37", error.message);
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const passcheck = await bcrypt.compare(password, user.password);
        if (!passcheck) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        
        const token = generateToken(user._id);

        // 2. Set the secure cookie options
        const cookieOptions = {
            httpOnly: true, // JS cannot read this cookie (Prevents XSS)
            secure: process.env.NODE_ENV === 'production', // True in production (HTTPS only)
            sameSite: 'strict', // Prevents Cross-Site Request Forgery (CSRF)
            maxAge: 30 * 24 * 60 * 60 * 1000, // Expires in 30 days
        };

        // 3. Attach the cookie to the response object (Name it 'jwt')
        res.cookie('jwt', token, cookieOptions);

        // 4. Send the JSON response (Notice: NO token in the body anymore!)
        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } 

     catch (error) {
        console.error("❌ Error in login controller: - authController.js:87", error.message);
        res.status(500).json({ message: error.message }); // Changed to 500 for internal server errors
    }
}



export const getAddresses = async (req, res) => {
    try {
        // 1. Ask MongoDB to find ALL addresses where the 'user' matches our cookie ID
        // We also filter out any addresses they have soft-deleted
        const addresses = await Address.find({ 
            user: req.user._id,
            isDeleted: false 
        });

        // 2. Return the array of addresses to the frontend
        res.status(200).json({
            message: "Addresses fetched successfully",
            count: addresses.length,
            addresses: addresses
        });

    } catch (error) {
        console.error("❌ Error fetching addresses: - authController.js:111", error.message);
        res.status(500).json({ message: "Server error while fetching addresses" });
    }
};