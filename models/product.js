import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        description: { type: String, required: true },
        price: { type: Number, required: true },
        category: { type: String, required: true },
        stock: { type: Number, required: true, default: 0 },
        // This links the product to the exact Admin who created it
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        isDelete:{type:Boolean,default:false}

    },
    { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;