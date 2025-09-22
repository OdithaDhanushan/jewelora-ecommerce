const express = require("express");
const router = express.Router();
const wishlistController = require("../Controllers/WishlistController");
const { auth } = require("../middleware/auth");

// All wishlist routes require authentication
router.use(auth);

router.get("/", wishlistController.getWishlist);
router.post("/add", wishlistController.addToWishlist);
router.delete("/remove/:productId", wishlistController.removeFromWishlist);
router.get("/check/:productId", wishlistController.checkWishlistStatus);

module.exports = router;
