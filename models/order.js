import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
    {
        // 1. The Relational Anchor
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        // 2. The Item Snapshot (Denormalized - No Image)
        items: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true,
                },
                name: { type: String, required: true },
                price: { type: Number, required: true }, // The locked-in price
                quantity: { type: Number, required: true },
            },
        ],

        // 3. The Address Snapshot (Denormalized - Matches your Address table)
        shippingAddress: {
            street: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            zipCode: { type: String, required: true },
            country: { type: String, required: true },
        },

        // 4. The Financials
        totalPrice: {
            type: Number,
            required: true,
            default: 0.0,
        },

        // 5. The State Machine (Tracking the order lifecycle)
        isPaid: {
            type: Boolean,
            required: true,
            default: false,
        },
        paidAt: {
            type: Date, // Logs the exact millisecond the payment gateway approved it
        },
        isDelivered: {
            type: Boolean,
            required: true,
            default: false,
        },
        deliveredAt: {
            type: Date, // Admin updates this when the package arrives
        },
    },
    { 
        timestamps: true // Automatically gives us createdAt (Order Date) and updatedAt
    }
);

export default mongoose.models.Order || mongoose.model('Order', orderSchema);