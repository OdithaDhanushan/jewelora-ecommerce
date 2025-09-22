const express = require("express");
const router = express.Router();
const orderController = require("../Controllers/OrderController");
const { auth } = require("../middleware/auth");

// All order routes require authentication
router.use(auth);

router.post("/", orderController.createOrder);
router.post("/create-from-payment", orderController.createOrderFromPayment);
router.get("/", orderController.getUserOrders);
router.get("/:id", orderController.getOrder);
router.put("/:id/status", orderController.updateOrderStatus);
router.post("/:id/return", orderController.requestReturn);
router.get("/track/:orderNumber", orderController.trackOrder);
router.get("/payments/history", orderController.getUserPaymentHistory);

module.exports = router;
