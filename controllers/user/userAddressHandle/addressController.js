import Address from '../../../models/address.js';
import bcrypt from "bcryptjs";
import User from "../../../models/User.js";

export const addAddress = async (req, res) => {
    try {
        const { street, city, state, zipCode, country } = req.body;
        const addressExists = await Address.findOne({
            user: req.user._id,
            street,
            city,
            state,
            zipCode,
            country,
            isDeleted: false 
        });
        if (addressExists) {
            return res.status(400).json({ 
                message: "This address already exists in your profile" 
            });
        }

        const address = await Address.create({
            user: req.user._id,
            street,
            city,
            state,
            zipCode,
            country
        });

        res.status(201).json({ 
            message: "Address added successfully", 
            address 
        });

    } catch (error) {
        console.error("❌ Error adding address: - addressController.js:38", error.message);
        res.status(500).json({ message: "Server error while adding address" });
    }
};




export const updateAddress = async (req, res) => {
    try {
        // 1. Find the specific address using the ID in the URL
        const address = await Address.findById(req.params.id);

        // 2. Check if the address exists and is active (not soft-deleted)
        if (!address || address.isDeleted) {
            return res.status(404).json({ message: "Address not found" });
        }

        // 3. SECURITY CHECK: Does the logged-in user actually own this address?
        if (address.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "Not authorized to edit this address" });
        }

        // 4. Update the fields using the "Logical OR" technique
        address.street = req.body.street || address.street;
        address.city = req.body.city || address.city;
        address.state = req.body.state || address.state;
        address.zipCode = req.body.zipCode || address.zipCode;
        address.country = req.body.country || address.country;

        // 5. Save the modified document back to MongoDB
        const updatedAddress = await address.save();

        res.status(200).json({ 
            message: "Address updated successfully", 
            address: updatedAddress 
        });

    } catch (error) {
        console.error("❌ Error updating address: - addressController.js:77", error.message);
        res.status(500).json({ message: "Server error while updating address" });
    }
};



export const getAddresses = async (req, res) => {
    try {
        // 1. Ask MongoDB to find ALL addresses where the 'user' matches our cookie ID
        // We also filter out any addresses they have soft-deleted
        const addresses = await Address.find({ 
            user: req.user._id,
            isDeleted: false 
        });
        
        if (addresses.length === 0) {
            return res.status(200).json({
                message: "You currently have no saved addresses",
                count: 0,
                addresses: []
            });
        }

        // 2. Return the array of addresses to the frontend
        res.status(200).json({
            message: "Addresses fetched successfully",
            count: addresses.length,
            addresses: addresses
        });

    } catch (error) {
        console.error("❌ Error fetching addresses: - addressController.js:109", error.message);
        res.status(500).json({ message: "Server error while fetching addresses" });
    }
};





export const deleteAddress = async (req, res) => {
    try {
        // 1. Find the exact address in the database warehouse
        const address = await Address.findById(req.params.id);

        // 2. The Existence & Idempotency Check
        if (!address || address.isDeleted) {
            return res.status(404).json({ message: "Address not found" });
        }

        // 3. The Hacker Check (Authorization)
        if (address.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "Not authorized to delete this address" });
        }

        // 4. The Soft Delete mechanism
        address.isDeleted = true;
        
        // 5. Save the updated state to the database
        await address.save();

        res.status(200).json({ 
            message: "Address removed successfully" 
        });

    } catch (error) {
        console.error("❌ Error deleting address: - addressController.js:144", error.message);
        res.status(500).json({ message: "Server error while deleting address" });
    }
};



