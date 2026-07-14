import mongoose from 'mongoose';

// 1. Define the sub-schema for individual items in the cart
const cartItemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product', // This must exactly match the name of your Product model
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity cannot be less than 1.'],
        default: 1
    }
}, { _id: false }); // Prevents Mongoose from generating useless sub-IDs


const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // This must exactly match the name of your User model
        required: true,
        unique: true // Ensures one user only ever has one active cart
    },
    items: [cartItemSchema] // Embeds the item schema array
}, { 
    timestamps: true // Automatically adds createdAt and updatedAt dates
});

// 3. Export the model
export default mongoose.model('Cart', cartSchema);