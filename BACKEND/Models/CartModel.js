const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const cartItemSchema = new Schema({
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1 },
    customization: {
        material: { type: String },
        gemstone: { type: String },
        size: { type: String },
        engraving: { type: String }
    },
    price: { type: Number, required: true }
});

const cartSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: [cartItemSchema],
    appliedCoupon: {
        code: { type: String },
        discount: { type: Number },
        discountType: { type: String, enum: ['percentage', 'fixed'] }
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Cart", cartSchema);
