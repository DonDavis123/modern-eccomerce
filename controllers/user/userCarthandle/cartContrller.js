import Cart from '../../../models/cartItem.js'
import Product from '../../../models/product.js'

export const addToCart = async (req, res) => {
    try {
        // 1. Extract the product ID and quantity from the frontend request
        // We default quantity to 1 if the frontend doesn't send it
        const { productId, quantity = 1 } = req.body;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required to add an item to the cart."
            });
        }
        
        
        const product= await Product.findById(productId);
        
        // If someone sends a fake ID, stop them immediately
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found." });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ 
                success: false, 
                message: `Cannot add to cart. Only ${product.stock} left in stock.` 
            });
        }

        const userId = req.user._id; // Comes from your protect middleware

        // 2. Look for an existing cart for this user
        let cart = await Cart.findOne({ userId });

        if (cart) {
            // --- SCENARIO A: The user already has a cart ---

            // Find if the product already exists in the items array
            // Note: We MUST use .toString() because MongoDB ObjectIds cannot be compared with === directly
            const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);

            if (itemIndex > -1) {
                // Product is already in the cart! Just increment the quantity.
                cart.items[itemIndex].quantity += quantity;
            } else {
                // Product is not in the cart yet. Push it as a new item.
                cart.items.push({ productId, quantity });
            }

            // Save the updated cart
            await cart.save();

        } else {
            // --- SCENARIO B: The user does NOT have a cart yet ---
            
            // Create a brand new cart document for them
            cart = await Cart.create({
                userId: userId,
                items: [{ productId, quantity }]
            });
        }

        // 3. (Optional but recommended) Populate the product data before sending the response
        // so the frontend can immediately show the item name and price in a toast notification.
        await cart.populate('items.productId', 'name price image');

        res.status(200).json({
            success: true,
            message: "Item added to cart successfully.",
            data: cart
        });

    } catch (error) {
        console.error("Error adding to cart: - cartContrller.js:76", error);
        res.status(500).json({
            success: false,
            message: "Server Error: Could not add item to cart."
        });
    }
};




export const removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;
        const userId = req.user._id;

        // 1. Find the user's cart
        let cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found."
            });
        }

        // 2. The Mongoose Way: Surgically remove the item
        // Because of your { _id: false } schema, Mongoose knows exactly how to find 
        // the item just by matching the productId field!
        cart.items.pull({ productId: productId });

        // 3. Save the updated cart to the database
        await cart.save();

        // 4. Populate the remaining items 
        // We still populate so the frontend has the image/name data to re-render the cart UI
        await cart.populate('items.productId', 'name price image');

        // 5. Send the updated cart state back to the frontend
        res.status(200).json({
            success: true,
            message: "Item removed from cart.",
            itemsCount: cart.items.length,
            data: cart.items
        });

    } catch (error) {
        console.error("❌ Error removing item from cart: - cartContrller.js:123", error);
        res.status(500).json({
            success: false,
            message: "Server Error: Could not remove the item."
        });
    }
};






/**
 * @desc    Get the user's cart and calculate total price securely
 * @route   GET /api/cart
 */
export const getCart = async (req, res) => {
    try {
        const userId = req.user._id;

        // 1. Fetch the cart and POPULATE the live product data.
        // We MUST fetch the 'price' here to do the secure math.
        const cart = await Cart.findOne({ userId })
            .populate('items.productId', 'name price image stock');

        // 2. Handle empty/missing carts gracefully
        if (!cart || cart.items.length === 0) {
            return res.status(200).json({
                success: true,
                message: "Cart is empty",
                totalPrice: 0,
                data: []
            });
        }

        // 3. THE SECURE CALCULATOR
        // We use standard JavaScript array.reduce() to loop through the items.
        // It multiplies the live database price by the user's quantity.
        const calculatedTotal = cart.items.reduce((accumulator, item) => {
            // Check if the product still exists in the database just in case an Admin deleted it!
            if (item.productId) { 
                return accumulator + (item.productId.price * item.quantity);
            }
            return accumulator;
        }, 0);

        // Optional: Round the total to 2 decimal places to avoid weird JavaScript float math (like 19.9900000001)
        const finalTotal = Math.round(calculatedTotal * 100) / 100;

        // 4. Send the fully populated cart AND the secure total back to React
        res.status(200).json({
            success: true,
            count: cart.items.length,
            totalPrice: finalTotal,
            data: cart.items
        });

    } catch (error) {
        console.error("❌ Error fetching cart: - cartContrller.js:182", error.message);
        res.status(500).json({ success: false, message: "Server Error: Could not fetch cart." });
    }
};