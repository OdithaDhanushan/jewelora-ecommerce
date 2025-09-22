const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const orderItemSchema = new Schema({
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    customization: {
        material: { type: String },
        gemstone: { type: String },
        size: { type: String },
        engraving: { type: String }
    }
});

const orderSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    orderNumber: { type: String, unique: true },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    tax: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    status: { 
        type: String, 
        enum: ['pending', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'returned', 'cancelled'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    paymentMethod: { type: String, required: true },
    paymentIntentId: { type: String }, // Stripe Payment Intent ID
    shippingAddress: {
        type: { type: String, enum: ['home', 'work', 'other'], default: 'home' },
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
        country: { type: String, required: true }
    },
    billingAddress: {
        type: { type: String, enum: ['home', 'work', 'other'], default: 'home' },
        street: { type: String },
        city: { type: String },
        state: { type: String },
        zipCode: { type: String },
        country: { type: String }
    },
    trackingInfo: {
        carrier: { type: String, enum: ['internal', 'dhl', 'fedex', 'ups', 'usps', 'other'] },
        trackingNumber: { type: String },
        estimatedDelivery: { type: Date },
        actualDelivery: { type: Date },
        currentLocation: {
            latitude: { type: Number },
            longitude: { type: Number },
            address: { type: String },
            city: { type: String },
            state: { type: String },
            country: { type: String },
            lastUpdated: { type: Date }
        },
        deliveryPerson: {
            name: { type: String },
            phone: { type: String },
            email: { type: String },
            photo: { type: String }
        },
        trackingHistory: [{
            status: { type: String },
            location: { type: String },
            timestamp: { type: Date, default: Date.now },
            description: { type: String },
            coordinates: {
                latitude: { type: Number },
                longitude: { type: Number }
            }
        }]
    },
    productionInfo: {
        status: {
            type: String,
            enum: ['pending', 'in_production', 'quality_check', 'completed', 'shipped'],
            default: 'pending'
        },
        progress: { type: Number, min: 0, max: 100, default: 0 },
        currentStage: {
            type: String,
            enum: ['design', 'material_preparation', 'crafting', 'quality_check', 'polishing', 'packaging'],
            default: 'design'
        },
        startDate: { type: Date },
        estimatedCompletion: { type: Date },
        actualCompletion: { type: Date },
        lastUpdate: { type: Date, default: Date.now },
        milestones: [{
            stage: { type: String },
            progress: { type: Number },
            completedAt: { type: Date },
            message: { type: String }
        }]
    },
    notes: { type: String },
    refundRequest: {
        requested: { type: Boolean, default: false },
        reason: { type: String },
        status: { 
            type: String, 
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        },
        requestedAt: { type: Date }
    },
    invoice: {
        invoiceNumber: { type: String },
        generatedAt: { type: Date },
        pdfUrl: { type: String },
        status: { 
            type: String, 
            enum: ['pending', 'generated', 'sent', 'paid'],
            default: 'pending'
        }
    },
    proofOfDelivery: {
        signature: { type: String }, // Base64 encoded signature
        photo: { type: String }, // URL to delivery photo
        deliveredAt: { type: Date },
        deliveredBy: { type: String },
        recipientName: { type: String },
        recipientId: { type: String }, // ID verification
        notes: { type: String }
    },
    notifications: [{
        type: { 
            type: String, 
            enum: ['email', 'sms', 'push', 'in_app'],
            required: true 
        },
        status: { 
            type: String, 
            enum: ['pending', 'sent', 'delivered', 'failed'],
            default: 'pending'
        },
        sentAt: { type: Date },
        content: { type: String },
        recipient: { type: String }
    }],
    statusHistory: [{
        status: { type: String, required: true },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: String }, // User ID or 'system'
        reason: { type: String },
        notes: { type: String }
    }]
}, {
    timestamps: true
});

// Generate order number and ensure totalAmount is set before saving
orderSchema.pre('save', function(next) {
    // Generate order number if not set
    if (!this.orderNumber) {
        this.orderNumber = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }
    
    // Ensure totalAmount is set (for frontend compatibility)
    if (this.total && !this.totalAmount) {
        this.totalAmount = this.total;
    }
    
    next();
});

// Alternative: Make orderNumber not required and generate it in pre-save
orderSchema.pre('validate', function(next) {
    if (!this.orderNumber) {
        this.orderNumber = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }
    next();
});

module.exports = mongoose.model("Order", orderSchema);
