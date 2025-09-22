const express = require("express");
const router = express.Router();
const reviewController = require("../Controllers/ReviewController");
const { auth } = require("../middleware/auth");

// Public routes
router.get("/product/:productId", reviewController.getProductReviews);

// Protected routes
router.use(auth);
router.post("/", reviewController.createReview);
router.get("/my-reviews", reviewController.getUserReviews);
router.put("/:reviewId", reviewController.updateReview);
router.delete("/:reviewId", reviewController.deleteReview);
router.post("/:reviewId/helpful", reviewController.markHelpful);

module.exports = router;
