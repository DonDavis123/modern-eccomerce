// WARNING: Look at the relative path here!
// WARNING: Look at the relative path here!
import Product from "../../../models/product.js";


export const addProduct = async (req, res) => {
    try {
        // 1. Unpack the data coming from the frontend (Postman)
        const { name, description, price, category, stock } = req.body;

        // 2. The Validation Check
        if (!name || !description || !price || !category) {
            return res.status(400).json({ 
                message: "Please provide name, description, price, and category" 
            });
        }

        // 3. Create the product and link it to the creator
        const product = await Product.create({
            name,
            description,
            price,
            category,
            stock: stock || 0,
            user: req.user._id // The ID badge grabbed by your protect middleware
        });

        // 4. Send the success receipt
        res.status(201).json({
            message: "Product created successfully",
            product: product
        });

    } catch (error) {
        console.error("❌ Error adding product: - productController.js:35", error.message);
        res.status(500).json({ message: "Server error while adding product" });
    }
};




/**
 * @desc    Update an existing product (Partial Update)
 * @route   PATCH /api/products/updateproduct/:id
 */
export const updateProduct = async (req, res) => {
    try {
        // 1. Find the product in the warehouse using the ID from the URL
        const product = await Product.findById(req.params.id);

        // 2. The Existence Check
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if(product.isDelete==true)
        {
            return res.status(404).json({message:"Product already deleted"})
        }

        
        if (req.body.name) product.name = req.body.name;
        if (req.body.description) product.description = req.body.description;
        if (req.body.price) product.price = req.body.price;
        if (req.body.category) product.category = req.body.category;
        
        // Stock can technically be 0 (which is falsy in JS), so we check if it is undefined
        if (req.body.stock !== undefined) product.stock = req.body.stock;

        // 4. Save the newly patched product back to the database
        const updatedProduct = await product.save();

        // 5. Send the success receipt
        res.status(200).json({
            message: "Product updated successfully",
            product: updatedProduct
        });

    } catch (error) {
        // If the ID in the URL is the wrong format, Mongoose throws a specific error
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ message: "Invalid product ID format" });
        }
        console.error("❌ Error updating product: - productController.js:85", error.message);
        res.status(500).json({ message: "Server error while updating product" });
    }
};





/**
 * @desc    Soft delete a product (Hide from store)
 * @route   DELETE /api/products/deleteproduct/:id
 */
export const deleteProduct = async (req, res) => {
    try {
        // 1. Find the product using the ID from the URL
        const product = await Product.findById(req.params.id);

        // 2. The Existence Check
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // 3. The Soft Delete: Flip your custom switch to true
        product.isDelete = true;

        // 4. Save the updated product back to the database
        await product.save();

        // 5. Send the success receipt
        res.status(200).json({ 
            message: "Product successfully removed from the storefront" 
        });

    } catch (error) {
        // Handle invalid MongoDB ID formats
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ message: "Invalid product ID format" });
        }
        console.error("❌ Error deleting product: - productController.js:124", error.message);
        res.status(500).json({ message: "Server error while deleting product" });
    }
};





