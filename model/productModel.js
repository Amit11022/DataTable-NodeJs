// Import mongoose
const mongoose = require("mongoose");

// Create Product Schema
const productSchema = new mongoose.Schema({

    // Product Name
    productName: {
        type: String,
        required: true,
        trim: true
    },

    // Product Price
    price: {
        type: Number,
        required: true,
        min: 1
    },

    // Product Category
    category: {
        type: String,
        required: true
    },

    // Product ID
    productId: {
        type: String,
        required: true,
        unique: true
    }

},
{
    // Automatically adds createdAt and updatedAt fields
    timestamps: true
});

// Export Product Model
module.exports = mongoose.model("Product", productSchema);