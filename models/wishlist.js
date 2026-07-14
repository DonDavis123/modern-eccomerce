import mongoose from 'mongoose';

const wishlistSchema = new mongoose.Schema({
    // 1. Who owns this wishlist?
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Must match your User model name exactly
        required: true,
        unique: true // CRITICAL: Ensures one user only ever gets one wishlist!
    },
    
    // 2. The simple, flat array of Product IDs
    products: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product' // Must match your Product model name exactly
    }]
}, { 
    timestamps: true // Automatically tracks when the list was created/updated
});

// The Senior Safeguard: Prevents Mongoose from crashing during hot-reloads
export default mongoose.models.Wishlist || mongoose.model('Wishlist', wishlistSchema);