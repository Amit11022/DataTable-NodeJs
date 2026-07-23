// Import Express
const express = require("express");

// Create Router
const router = express.Router();

// Import Product Model
const Product = require("../model/productModel");

// Import Validation Methods
const { body, validationResult } = require("express-validator");


// Home Page - Display Products
router.get("/", async (req, res) => {

    try {

        // Get search, category and sort values from URL
        const search = req.query.search || "";
        const category = req.query.category || "";
        const sort = req.query.sort || "";

        // Create filter object
        let filter = {};

        // Search by Product Name
        if (search) {
            filter.productName = {
                $regex: search,
                $options: "i"
            };
        }

        // Search by Category
        if (category) {
            filter.category = {
                $regex: category,
                $options: "i"
            };
        }

        // Fetch Products
        let query = Product.find(filter);

        // Sort Price Low to High
        if (sort === "low") {
            query = query.sort({ price: 1 });
        }

        // Sort Price High to Low
        if (sort === "high") {
            query = query.sort({ price: -1 });
        }

        // Get Products
        const products = await query;


         // Pass products and search values to EJS
        res.render("home", {
            products,
            search,
            category,
            sort
        });
        
        

    } catch (err) {

        console.log(err);

    }

});


// Add Product Page
router.get("/add", (req, res) => {

    // Open Add Product Form
    res.render("addProduct", {
        errors: [],
        oldData: {}
    });

});


// Insert Product
router.post(

    "/insert",

    // Validation Rules
    [

        body("productName")
            .notEmpty()
            .withMessage("Product Name is required"),

        body("price")
            .notEmpty()
            .withMessage("Price is required")
            .isNumeric()
            .withMessage("Price must be a number"),

        body("category")
            .notEmpty()
            .withMessage("Category is required"),

        body("productId")
            .notEmpty()
            .withMessage("Product ID is required")

    ],

    async (req, res) => {

        // Check Validation Errors
        const errors = validationResult(req);

        // If Validation Fails
        if (!errors.isEmpty()) {

            return res.render("addProduct", {
                errors: errors.array(),
                oldData: req.body
            });

        }

        // Save Product
        await Product.create(req.body);

        // Redirect to Home Page
        res.redirect("/");

    }

);


// Edit Product Page
router.get("/edit/:id", async (req, res) => {

    // Find Product by ID
    const product = await Product.findById(req.params.id);

    // Open Edit Page
    res.render("editProduct", {
        product,
        errors: []
    });

});


// Update Product
router.post(

    "/update/:id",

    // Validation Rules
    [

        body("productName")
            .notEmpty()
            .withMessage("Product Name is required"),

        body("price")
            .notEmpty()
            .withMessage("Price is required")
            .isNumeric()
            .withMessage("Price must be numeric"),

        body("category")
            .notEmpty()
            .withMessage("Category is required"),

        body("productId")
            .notEmpty()
            .withMessage("Product ID is required")

    ],

    async (req, res) => {

        // Check Validation Errors
        const errors = validationResult(req);

        // If Validation Fails
        if (!errors.isEmpty()) {

            return res.render("editProduct", {
                product: {
                    _id: req.params.id,
                    ...req.body
                },
                errors: errors.array()
            });

        }

        // Update Product
        await Product.findByIdAndUpdate(req.params.id, req.body);

        // Redirect to Home Page
        res.redirect("/");

    }

);


// Delete Product
router.get("/delete/:id", async (req, res) => {

    // Delete Product by ID
    await Product.findByIdAndDelete(req.params.id);

    // Redirect to Home Page
    res.redirect("/");

});


// Export Router
module.exports = router;