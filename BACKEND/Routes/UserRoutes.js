const express = require("express");
const router = express.Router();
const userController = require("../Controllers/UserControllers");


// Debug log
console.log("✅ UserRoutes loaded");

// Test route
router.post("/Users", (req, res) => {
  res.json({ message: "POST /api/Users working!" });
});


// User registration & login
router.post('/register', userController.register);
router.post('/login', userController.login);

// Edit profile
router.put('/profile/:id', userController.editProfile);

// Password reset
router.post('/reset-password', userController.resetPassword);

// Dashboard
router.get('/dashboard/:id', userController.getDashboard);

// Purchase history
router.get('/history/:id', userController.getPurchaseHistory);

// Addresses
router.get('/addresses/:id', userController.getAddresses);
router.post('/addresses/:id', userController.addAddress);

// Wishlist
router.get('/wishlist/:id', userController.getWishlist);
router.post('/wishlist/:id', userController.addToWishlist);
router.delete('/wishlist/:id/:itemId', userController.removeFromWishlist);

// Existing user CRUD
router.get('/Users', userController.getAllUsers);
router.post('/api/Users', userController.addUsers);
router.get('/api/Users/:id', userController.getById);
router.put('/api/Users/:id', userController.updateUser);
router.delete('/api/Users/:id', userController.deleteUser);

module.exports = router;





