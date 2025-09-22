const express = require("express");
const router = express.Router();
const cartController = require("../Controllers/CartController");
const { auth } = require("../middleware/auth");

// All cart routes require authentication
router.use(auth);

router.get("/", cartController.getCart);
router.post("/add", cartController.addToCart);
router.put("/item/:itemId", cartController.updateCartItem);
router.delete("/item/:itemId", cartController.removeFromCart);
router.delete("/clear", cartController.clearCart);
router.post("/coupon", cartController.applyCoupon);
router.delete("/coupon", cartController.removeCoupon);

module.exports = router;
