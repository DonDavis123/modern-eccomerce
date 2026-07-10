import User from '../../../models/User.js';

export const unblockUser = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please provide an email address to unblock."
            });
        }

        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: `No user found with the email ${email}.` 
            });
        }

        // Check if the user is actually blocked in the first place
        if (!user.isblocked) {
            return res.status(400).json({
                success: false,
                message: "This user is already active and not blocked."
            });
        }

        // Remove the block and save
        user.isblocked = false;
        await user.save();

        res.status(200).json({
            success: true,
            message: `Account associated with ${user.email} has been unblocked. They can now log in.`
        });

    } catch (error) {
        console.error("Error unblocking user by email: - userunblock.js:41", error);
        res.status(500).json({
            success: false,
            message: "Server Error: Could not process the unblock request."
        });
    }
};