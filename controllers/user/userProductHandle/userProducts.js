import Product from '../../../models/product.js'
export const getPublicProducts = async (req, res) => {
    
    try {
        console.log("🔍 Postman sent this query: - userProducts.js:5", req.query); 

       
        const { deviceBrand, model, material, color } = req.query;

        // Base filter: NEVER show deleted products to the public
        let queryFilter = { isDeleted: false };

        // (Optional) Hide out-of-stock items from the public store
        // queryFilter.stock = { $gt: 0 }; 

        // Apply dynamic filters
        if (deviceBrand) queryFilter.deviceBrand = deviceBrand;
        if (material) queryFilter.material = material;
        if (color) queryFilter.color = color;
        if (model) queryFilter.compatibleModels = { $in: [model] };

        const products = await Product.find(queryFilter);

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        console.error("❌ Error fetching public products: - userProducts.js:30", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};