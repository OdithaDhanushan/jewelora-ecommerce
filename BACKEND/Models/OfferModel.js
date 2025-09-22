const mongoose = require('mongoose');

const OfferSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },

    type: {
      type: String,
      enum: ['ring', 'necklace_or_pendant', 'earrings', 'bracelets_or_bangles', 'other'],
      required: true,
    },
    metal: { type: String, enum: ['gold', 'silver'], required: true },
    karat: { type: String, enum: ['22', '24', null], default: null },

    gems: {
      type: [{ type: String, enum: ['diamond', 'ruby', 'sapphire', 'emerald'] }],
      default: [],
    },

    ringSize: { type: String, default: null },
    bangleSize: { type: String, default: null },
    chainLength: { type: String, default: null },

    quantity: { type: Number, min: 1, default: 1 },
    notes: { type: String, default: '' },

    subtotalLkr: { type: Number, required: true },
    status: {
      type: String,
      enum: ['new', 'approved', 'rejected', 'ongoing', 'completed'],
      default: 'new',
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Offer', OfferSchema);
