// Import your Mongoose Product model
// (Adjust the path if your folder structure is slightly different)
import Product from '../../../models/product.js';


export const getProducts = async (req, res) => {
    try {
        // Fetch products from the database. 
        // Tip: You can add an object like { isActive: true } inside find() 
        // if you want to hide deleted or out-of-stock items from normal users.
        const products = await Product.find({});

        // Send a successful response with the data
        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });

    } catch (error) {
        console.error("Error fetching user products: - userProducts.js:21", error);
        
        // Send an error response if the database query fails
        res.status(500).json({
            success: false,
            message: "Server Error: Could not fetch the product list."
        });
    }
};