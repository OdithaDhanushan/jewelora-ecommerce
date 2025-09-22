const express = require("express");
const router = express.Router();
const authController = require("../Controllers/AuthController");
const { auth } = require("../middleware/auth");

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);

// Protected routes
router.get("/profile", auth, authController.getProfile);
router.put("/profile", auth, authController.updateProfile);
router.post("/address", auth, authController.addAddress);
router.get("/orders", auth, authController.getOrderHistory);

module.exports = router;
