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
    const search = req.query.search || "";
    const category = req.query.category || "";
    const sort = req.query.sort || "";

    if (req.dbError) {
        return res.status(200).render("home", {
            products: [],
            search,
            category,
            sort,
            dbError: req.dbError
        });
    }

    try {
        let filter = {};

        if (search) {
            filter.productName = {
                $regex: search,
                $options: "i"
            };
        }

        if (category) {
            filter.category = {
                $regex: category,
                $options: "i"
            };
        }

        let query = Product.find(filter);

        if (sort === "low") {
            query = query.sort({ price: 1 });
        }

        if (sort === "high") {
            query = query.sort({ price: -1 });
        }

        const products = await query;

        return res.render("home", {
            products,
            search,
            category,
            sort,
            dbError: null
        });
    } catch (err) {
        console.error(err);
        return res.status(503).render("home", {
            products: [],
            search,
            category,
            sort,
            dbError: "Database temporarily unavailable. Please try again later."
        });
    }
});

// Add Product Page
router.get("/add", (req, res) => {
    res.render("addProduct", {
        errors: [],
        oldData: {}
    });
});

// Insert Product
router.post(
    "/insert",
    [
        body("productName").notEmpty().withMessage("Product Name is required"),
        body("price")
            .notEmpty()
            .withMessage("Price is required")
            .isNumeric()
            .withMessage("Price must be a number"),
        body("category").notEmpty().withMessage("Category is required"),
        body("productId").notEmpty().withMessage("Product ID is required")
    ],
    async (req, res) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.render("addProduct", {
                errors: errors.array(),
                oldData: req.body
            });
        }

        if (req.dbError) {
            return res.status(503).render("addProduct", {
                errors: [{ msg: req.dbError }],
                oldData: req.body
            });
        }

        try {
            await Product.create(req.body);
            return res.redirect("/");
        } catch (err) {
            console.error(err);
            return res.status(503).render("addProduct", {
                errors: [{ msg: "Failed to save product. Database unavailable." }],
                oldData: req.body
            });
        }
    }
);

// Edit Product Page
router.get("/edit/:id", async (req, res) => {
    if (req.dbError) {
        return res.status(503).send(req.dbError);
    }

    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).send("Product not found");
        }
        return res.render("editProduct", {
            product,
            errors: []
        });
    } catch (err) {
        console.error(err);
        return res.status(400).send("Invalid product ID or database unavailable.");
    }
});

// Update Product
router.post(
    "/update/:id",
    [
        body("productName").notEmpty().withMessage("Product Name is required"),
        body("price")
            .notEmpty()
            .withMessage("Price is required")
            .isNumeric()
            .withMessage("Price must be numeric"),
        body("category").notEmpty().withMessage("Category is required"),
        body("productId").notEmpty().withMessage("Product ID is required")
    ],
    async (req, res) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.render("editProduct", {
                product: {
                    _id: req.params.id,
                    ...req.body
                },
                errors: errors.array()
            });
        }

        if (req.dbError) {
            return res.status(503).render("editProduct", {
                product: {
                    _id: req.params.id,
                    ...req.body
                },
                errors: [{ msg: req.dbError }]
            });
        }

        try {
            await Product.findByIdAndUpdate(req.params.id, req.body);
            return res.redirect("/");
        } catch (err) {
            console.error(err);
            return res.status(503).render("editProduct", {
                product: {
                    _id: req.params.id,
                    ...req.body
                },
                errors: [{ msg: "Failed to update product. Database unavailable." }]
            });
        }
    }
);

// Delete Product
router.get("/delete/:id", async (req, res) => {
    if (req.dbError) {
        return res.status(503).send(req.dbError);
    }

    try {
        await Product.findByIdAndDelete(req.params.id);
        return res.redirect("/");
    } catch (err) {
        console.error(err);
        return res.status(503).send("Failed to delete product. Database unavailable.");
    }
});

module.exports = router;
