const express = require("express");
const router = express.Router();
const paymentController = require("../Controllers/PaymentController");
const { auth } = require("../middleware/auth");

// All payment routes require authentication except webhooks
router.use((req, res, next) => {
    // Skip auth for webhook endpoint
    if (req.path === '/webhook') {
        return next();
    }
    // Apply auth middleware for all other routes
    auth(req, res, next);
});

// Payment processing routes
router.post("/create-payment-intent", paymentController.createPaymentIntent);
router.post("/confirm-payment", paymentController.confirmPayment);
router.post("/create-payment-method", paymentController.createPaymentMethod);
router.get("/payment-methods", paymentController.getUserPaymentMethods);
router.post("/refund", paymentController.processRefund);

// User payment management routes
router.get("/history", paymentController.getPaymentHistory);
router.get("/saved-methods", paymentController.getSavedPaymentMethods);
router.delete("/saved-methods/:paymentMethodId", paymentController.deletePaymentMethod);

// Webhook endpoint (no auth required)
router.post("/webhook", express.raw({type: 'application/json'}), paymentController.handleWebhook);

module.exports = router;
