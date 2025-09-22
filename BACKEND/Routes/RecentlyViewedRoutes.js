const express = require("express");
const router = express.Router();
const recentlyViewedController = require("../Controllers/RecentlyViewedController");
const { auth } = require("../middleware/auth");

// All recently viewed routes require authentication
router.use(auth);

router.get("/", recentlyViewedController.getRecentlyViewed);
router.post("/add", recentlyViewedController.addToRecentlyViewed);
router.delete("/:productId", recentlyViewedController.removeFromRecentlyViewed);
router.delete("/", recentlyViewedController.clearRecentlyViewed);

module.exports = router;