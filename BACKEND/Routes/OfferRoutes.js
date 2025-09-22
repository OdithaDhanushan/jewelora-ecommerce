const express = require('express');
const router = express.Router();
const offerController = require('../Controllers/OfferController');
const { auth } = require('../middleware/auth');

// Public routes
router.post('/create', offerController.createOffer);

// Protected routes (admin only)
router.get('/all', auth, offerController.getAllOffers);
router.put('/:id/status', auth, offerController.updateOfferStatus);
router.put('/:id', auth, offerController.updateOffer);
router.delete('/:id', auth, offerController.deleteOffer);

module.exports = router;
