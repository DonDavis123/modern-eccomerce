import Wishlist from '../../../models/wishlist.js';

/**
 * @desc    Add a product to the user's wishlist
 * @route   POST /api/wishlist/add
 */
export const addToWishlist = async (req, res) => {
    try {
        const { productId } = req.body;
        const userId = req.user._id; // Comes from your protect middleware

        // THE MAGIC: $addToSet prevents duplicates. upsert: true creates the list if it doesn't exist yet!
        const wishlist = await Wishlist.findOneAndUpdate(
            { userId: userId },
            { $addToSet: { products: productId } }, 
            { new: true, upsert: true } 
        );

        res.status(200).json({
            success: true,
            message: "Item added to wishlist!",
            data: wishlist.products
        });

    } catch (error) {
        console.error("❌ Error adding to wishlist: - wishlistController.js:26", error.message);
        res.status(500).json({ success: false, message: "Server Error: Could not add item." });
    }
};

/**
 * @desc    Remove a product from the user's wishlist
 * @route   DELETE /api/wishlist/remove/:productId
 */
export const removeFromWishlist = async (req, res) => {
    try {
        const { productId } = req.params;
        const userId = req.user._id;

        // THE MAGIC: $pull surgically removes the specific ID from the flat array
        const wishlist = await Wishlist.findOneAndUpdate(
            { userId: userId },
            { $pull: { products: productId } },
            { new: true } 
        );

        if (!wishlist) {
            return res.status(404).json({ success: false, message: "Wishlist not found." });
        }

        res.status(200).json({
            success: true,
            message: "Item removed from wishlist!",
            data: wishlist.products
        });

    } catch (error) {
        console.error("❌ Error removing from wishlist: - wishlistController.js:58", error.message);
        res.status(500).json({ success: false, message: "Server Error: Could not remove item." });
    }
};

/**
 * @desc    Get the user's populated wishlist
 * @route   GET /api/wishlist
 */
export const getWishlist = async (req, res) => {
    try {
        const userId = req.user._id;

        // THE MAGIC: .populate() swaps the raw IDs for the actual product name, price, and image
        const wishlist = await Wishlist.findOne({ userId })
            .populate('products', 'name price image');

        // If they don't have a wishlist yet, return an empty array so the frontend doesn't crash
        if (!wishlist) {
            return res.status(200).json({
                success: true,
                count: 0,
                data: []
            });
        }

        res.status(200).json({
            success: true,
            count: wishlist.products.length,
            data: wishlist.products
        });

    } catch (error) {
        console.error("❌ Error fetching wishlist: - wishlistController.js:91", error.message);
        res.status(500).json({ success: false, message: "Server Error: Could not fetch wishlist." });
    }
};