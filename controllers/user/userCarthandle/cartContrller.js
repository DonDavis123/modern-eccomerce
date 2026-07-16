import Cart from '../../../models/cartItem.js'
import Product from '../../../models/product.js'

export const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required to add an item to the cart."
            });
        }
        
        const product = await Product.findOne({ 
                _id: productId, 
                 isDeleted: { $ne: true } 
              });
        
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found." });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ 
                success: false, 
                message: `Cannot add to cart. Only ${product.stock} left in stock.` 
            });
        }

        const userId = req.user._id; 
        let cart = await Cart.findOne({ userId });

        if (cart) {
            // --- SCENARIO A: The user already has a cart ---
            const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);

            if (itemIndex > -1) {
                // FIX 1: Check the COMBINED quantity against the stock limit
                const proposedQuantity = cart.items[itemIndex].quantity + quantity;
                
                if (proposedQuantity > product.stock) {
                    return res.status(400).json({ 
                        success: false, 
                        message: `Cannot add more. You already have ${cart.items[itemIndex].quantity} in cart, and only ${product.stock} are available.` 
                    });
                }
                
                cart.items[itemIndex].quantity = proposedQuantity;
            } else {
                cart.items.push({ productId, quantity });
            }

            await cart.save();

        } else {
            // --- SCENARIO B: The user does NOT have a cart yet ---
            cart = await Cart.create({
                userId: userId,
                items: [{ productId, quantity }]
            });
        }

        await cart.populate('items.productId', 'name price image');

        res.status(200).json({
            success: true,
            message: "Item added to cart successfully.",
            data: cart
        });

    } catch (error) {
        console.error("Error adding to cart: - cartContrller.js:73", error);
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

        let cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found."
            });
        }

        // FIX 2: Use JavaScript filter instead of Mongoose pull for perfect accuracy
        cart.items = cart.items.filter(item => item.productId.toString() !== productId.toString());

        await cart.save();
        await cart.populate('items.productId', 'name price image');

        res.status(200).json({
            success: true,
            message: "Item removed from cart.",
            itemsCount: cart.items.length,
            data: cart.items
        });

    } catch (error) {
        console.error("❌ Error removing item from cart: - cartContrller.js:110", error);
        res.status(500).json({
            success: false,
            message: "Server Error: Could not remove the item."
        });
    }
};


export const getCart = async (req, res) => {
    try {
        const userId = req.user._id;

        const cart = await Cart.findOne({ userId })
            .populate({
                path: 'items.productId',
                select: 'name price image stock',
                match: { isDeleted: { $ne: true } } 
            });

        if (!cart || cart.items.length === 0) {
            return res.status(200).json({
                success: true,
                message: "Cart is empty",
                totalPrice: 0,
                data: []
            });
        }

        const calculatedTotal = cart.items.reduce((accumulator, item) => {
            if (item.productId) { 
                return accumulator + (item.productId.price * item.quantity);
            }
            return accumulator;
        }, 0);

        const finalTotal = Math.round(calculatedTotal * 100) / 100;

        // FIX 3: Strip out "Ghost" products (deleted by admin) before sending to React
        const cleanCartItems = cart.items.filter(item => item.productId !== null);

        res.status(200).json({
            success: true,
            count: cleanCartItems.length,
            totalPrice: finalTotal,
            data: cleanCartItems
        });

    } catch (error) {
        console.error("❌ Error fetching cart: - cartContrller.js:159", error.message);
        res.status(500).json({ success: false, message: "Server Error: Could not fetch cart." });
    }
};