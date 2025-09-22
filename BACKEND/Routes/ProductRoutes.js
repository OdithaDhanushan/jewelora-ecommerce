const express = require("express");
const router = express.Router();
const productController = require("../Controllers/ProductController");

// Public routes
router.get("/", productController.getProducts);
router.get("/featured", productController.getFeaturedProducts);
router.get("/categories", productController.getCategories);
router.get("/search", productController.searchProducts);
router.get("/:id", productController.getProduct);
router.post("/calculate-price", productController.calculatePrice);

module.exports = router;
