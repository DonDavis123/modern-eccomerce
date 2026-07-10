import User from '../../../models/User.js';

export const blockUser = async (req, res) => {
    try {
        // 1. Extract the email from the request body sent by the frontend
        const { email } = req.body;

        // 2. Validation: Ensure the admin actually provided an email
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please provide an email address to block."
            });
        }

        // 3. Find the user. We use .toLowerCase() to prevent case-sensitivity bypasses
        const user = await User.findOne({ email: email.toLowerCase() });

        // 4. Null Check
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: `No user found with the email ${email}.` 
            });
        }

        // 5. Security: Prevent blocking other admins
        if (user.role === 'admin') {
            return res.status(403).json({ 
                success: false, 
                message: "Security prevention: Cannot block another admin." 
            });
        }

        // 6. Check if they are already blocked to avoid unnecessary database saves
        if (user.isblocked) {
            return res.status(400).json({
                success: false,
                message: "This user is already blocked."
            });
        }

        // 7. Apply the block and save
        user.isblocked = true;
        await user.save();

        res.status(200).json({
            success: true,
            message: `Account associated with ${user.email} has been permanently blocked.`
        });

    } catch (error) {
        console.error("Error blocking user by email: - userblock.js:53", error);
        res.status(500).json({
            success: false,
            message: "Server Error: Could not process the block request."
        });
    }
};