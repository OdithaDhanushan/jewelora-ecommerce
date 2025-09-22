const express = require("express");
const router = express.Router();
const { auth, adminAuth } = require("../middleware/auth");
const AdminController = require("../Controllers/AdminController");

// All admin routes require authentication and admin role
router.use(auth);
router.use(adminAuth);

// User Management Routes
router.get("/users", AdminController.getAllUsers);
router.get("/users/:id", AdminController.getUserById);
router.delete("/users/:id", AdminController.deleteUser);
router.patch("/users/:id/status", AdminController.updateUserStatus);

// Product Management Routes
router.get("/products", AdminController.getAllProducts);
router.get("/products/:id", AdminController.getProductById);
router.post("/products", AdminController.createProduct);
router.put("/products/:id", AdminController.updateProduct);
router.delete("/products/:id", AdminController.deleteProduct);
router.patch("/products/:id/status", AdminController.updateProductStatus);

// Order Management Routes
router.get("/orders", AdminController.getAllOrders);
router.get("/orders/:id", AdminController.getOrderById);
router.patch("/orders/:id/status", AdminController.updateOrderStatus);

// Analytics Routes
router.get("/analytics", AdminController.getAnalytics);
router.get("/analytics/sales", AdminController.getSalesAnalytics);
router.get("/analytics/users", AdminController.getUserAnalytics);

module.exports = router;