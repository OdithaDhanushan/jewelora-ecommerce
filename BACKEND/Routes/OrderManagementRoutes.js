const express = require('express');
const router = express.Router();
const orderManagementController = require('../Controllers/OrderManagementController');
const { auth, adminAuth } = require('../middleware/auth');

// Order Status Management Routes
router.put('/orders/:orderId/status', adminAuth, orderManagementController.updateOrderStatus);
router.get('/orders/:orderId/tracking', auth, orderManagementController.getOrderTracking);
router.put('/orders/:orderId/tracking', adminAuth, orderManagementController.updateTrackingLocation);

// Invoice Management
router.post('/orders/:orderId/invoice', adminAuth, orderManagementController.generateInvoice);

// Proof of Delivery
router.post('/orders/:orderId/proof-of-delivery', adminAuth, orderManagementController.uploadProofOfDelivery);

// Admin Order Management
router.get('/admin/orders', adminAuth, orderManagementController.getAllOrders);
router.get('/admin/orders/statistics', adminAuth, orderManagementController.getOrderStatistics);

module.exports = router;
