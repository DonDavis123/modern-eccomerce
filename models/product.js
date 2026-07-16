import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, required: true },
        price: { type: Number, required: true },
        stock: { type: Number, required: true, default: 0 },
        
        // 1. The Main Category (If you only sell covers, you can default this)
        category: { 
            type: String, 
            required: true,
            default: "Phone Cover"
        },

        // 2. The Brand of the Phone (Crucial for top-level filtering)
        deviceBrand: {
            type: String,
            required: true,
            trim: true // e.g., "Apple", "Samsung", "Nothing"
        },

        // 3. The Specific Models (Notice this is an ARRAY!)
        compatibleModels: [{
            type: String,
            required: true,
            trim: true // e.g., ["iPhone 13", "iPhone 14"]
        }],

        // 4. The Build Material
        material: {
            type: String,
            required: true,
            trim: true // e.g., "Silicone", "Leather", "Hard Polycarbonate"
        },

        // 5. Visual Attributes (Optional but helpful)
        color: { type: String, trim: true },
        
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        isDeleted: { type: Boolean, default: false }
    },
    { timestamps: true }
);

// We index these fields because your users will search by them constantly!
productSchema.index({ deviceBrand: 1, compatibleModels: 1, material: 1 });

const Product = mongoose.model("Product", productSchema);
export default Product;