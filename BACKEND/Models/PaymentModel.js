const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const paymentSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    paymentIntentId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true }, // Amount in dollars
    currency: { type: String, default: 'usd' },
    status: {
        type: String,
        enum: ['pending', 'succeeded', 'failed', 'cancelled', 'requires_action'],
        default: 'pending'
    },
    paymentMethod: {
        type: { type: String, enum: ['card', 'bank_transfer', 'wallet'], default: 'card' },
        last4: { type: String },
        brand: { type: String },
        exp_month: { type: Number },
        exp_year: { type: Number }
    },
    customerId: { type: String }, // Stripe customer ID
    transactionId: { type: String }, // Stripe transaction ID
    refunds: [{
        refundId: { type: String },
        amount: { type: Number },
        reason: { type: String },
        status: { type: String, enum: ['pending', 'succeeded', 'failed', 'cancelled'] },
        createdAt: { type: Date, default: Date.now }
    }],
    metadata: {
        orderNumber: { type: String },
        customerEmail: { type: String },
        itemsCount: { type: Number }
    },
    processingFees: {
        stripeFee: { type: Number, default: 0 },
        applicationFee: { type: Number, default: 0 }
    }
}, {
    timestamps: true
});

// Index for faster queries
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ order: 1 });
// paymentIntentId already has unique index from schema definition
paymentSchema.index({ status: 1 });

// Virtual for formatted amount
paymentSchema.virtual('formattedAmount').get(function() {
    return (this.amount / 100).toFixed(2);
});

// Method to calculate total refunds
paymentSchema.methods.getTotalRefunded = function() {
    return this.refunds
        .filter(refund => refund.status === 'succeeded')
        .reduce((total, refund) => total + refund.amount, 0);
};

// Method to check if payment can be refunded
paymentSchema.methods.canRefund = function() {
    return this.status === 'succeeded' && this.getTotalRefunded() < this.amount;
};

// Static method to get payment statistics
paymentSchema.statics.getPaymentStats = async function(userId, startDate, endDate) {
    const match = { user: userId };
    
    if (startDate || endDate) {
        match.createdAt = {};
        if (startDate) match.createdAt.$gte = startDate;
        if (endDate) match.createdAt.$lte = endDate;
    }

    const stats = await this.aggregate([
        { $match: match },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalAmount: { $sum: '$amount' }
            }
        }
    ]);

    return stats.reduce((acc, stat) => {
        acc[stat._id] = {
            count: stat.count,
            totalAmount: stat.totalAmount
        };
        return acc;
    }, {});
};

module.exports = mongoose.model("Payment", paymentSchema);
