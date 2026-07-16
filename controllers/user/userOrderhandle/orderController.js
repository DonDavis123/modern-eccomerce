import Order from '../../../models/order.js';
import Product from '../../../models/product.js';
import Address from '../../../models/address.js';

/**
 * @desc    Create a direct order (Buy Now) bypassing the cart
 * @route   POST /api/orders/direct
 * @access  Private (Requires JWT Token)
 */
export const createDirectOrder = async (req, res) => {
    try {
        // ==========================================
        // PHASE 1: Payload Extraction
        // ==========================================
        const { productId, addressId, quantity = 1 } = req.body;
        const userId = req.user._id;

        if (!productId || !addressId) {
            return res.status(400).json({ 
                success: false, 
                message: "Product ID and Address ID are required." 
            });
        }

        // Validate quantity is a positive number
        if (quantity <= 0) {
            return res.status(400).json({ 
                success: false, 
                message: "Quantity must be at least 1." 
            });
        }

        // ==========================================
        // PHASE 2: Parallel Data Fetching
        // ==========================================
        // PRO TIP: Use Promise.all to fetch both documents at the exact same time.
        // This cuts your database wait time in half!
        const [product, address] = await Promise.all([
            Product.findOne({ _id: productId, isDeleted: { $ne: true } }),
            Address.findById(addressId)
        ]);

        // ==========================================
        // PHASE 3: The Security Guards
        // ==========================================
        
        // Guard A: Product & Inventory Checks
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found or is unavailable." });
        }
        if (quantity > product.stock) {
            return res.status(400).json({ 
                success: false, 
                message: `Order failed. Only ${product.stock} left in stock.` 
            });
        }

        // Guard B: Address Ownership & State Checks
        if (!address || address.isDeleted) {
            return res.status(404).json({ success: false, message: "Shipping address not found." });
        }
        // STRICT HACKER CHECK: Stop users from shipping to someone else's saved address
        if (address.user.toString() !== userId.toString()) {
            return res.status(401).json({ success: false, message: "Not authorized to use this address." });
        }

        // ==========================================
        // PHASE 4: The Snapshot & Math
        // ==========================================
        // The backend calculates the final price. NEVER trust frontend math.
        const finalPrice = product.price * quantity;

        // Create the frozen historical record
        const orderData = {
            userId: userId,
            items: [{
                productId: product._id,
                name: product.name,
                price: product.price, // Locked-in live price
                quantity: quantity
            }],
            shippingAddress: {
                street: address.street,
                city: address.city,
                state: address.state,
                zipCode: address.zipCode,
                country: address.country
            },
            totalPrice: finalPrice,
            isPaid: false // Must be false until Razorpay/Stripe confirms
        };

        // ==========================================
        // PHASE 5: Database Execution
        // ==========================================
        // 1. Save the order receipt
        const newOrder = await Order.create(orderData);

        // 2. Deduct the stock from the master warehouse
        product.stock -= quantity;
        await product.save();

        // 3. Handoff to Frontend
        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            orderId: newOrder._id, // React needs this ID for the payment page!
            totalPrice: newOrder.totalPrice
        });

    } catch (error) {
        console.error("❌ Error creating direct order: - orderController.js:112", error);
        res.status(500).json({ success: false, message: "Server Error: Could not process order." });
    }
};