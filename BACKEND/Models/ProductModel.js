const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const productSchema = new Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { 
        type: String, 
        enum: ['rings', 'necklaces', 'bracelets', 'earrings', 'watches', 'sets'],
        required: true 
    },
    subcategory: { type: String },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    images: [{ type: String, required: true }],
    materials: [{ 
        name: { type: String, required: true },
        price: { type: Number, default: 0 }
    }],
    gemstones: [{ 
        name: { type: String, required: true },
        price: { type: Number, default: 0 }
    }],
    sizes: [{ 
        name: { type: String, required: true },
        available: { type: Boolean, default: true }
    }],
    customizationOptions: {
        engraving: { type: Boolean, default: false },
        engravingPrice: { type: Number, default: 0 },
        colorOptions: [{ type: String }],
        metalOptions: [{ type: String }]
    },
    inventory: {
        quantity: { type: Number, default: 0 },
        lowStockThreshold: { type: Number, default: 5 },
        status: { 
            type: String, 
            enum: ['in_stock', 'low_stock', 'out_of_stock'], 
            default: 'in_stock' 
        }
    },
    stock: { type: Number, default: 0 }, // Alias for inventory.quantity for compatibility
    ratings: {
        average: { type: Number, default: 0 },
        count: { type: Number, default: 0 }
    },
    tags: [{ type: String }],
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    weight: { type: Number }, // in grams
    dimensions: {
        length: { type: Number },
        width: { type: Number },
        height: { type: Number }
    },
    shippingInfo: {
        weight: { type: Number },
        dimensions: {
            length: { type: Number },
            width: { type: Number },
            height: { type: Number }
        }
    }
}, {
    timestamps: true
});

// Pre-save hook to sync stock field with inventory.quantity
productSchema.pre('save', function(next) {
    // Sync stock field with inventory.quantity
    if (this.inventory && this.inventory.quantity !== undefined) {
        this.stock = this.inventory.quantity;
        
        // Update inventory status based on quantity
        if (this.inventory.quantity === 0) {
            this.inventory.status = 'out_of_stock';
        } else if (this.inventory.quantity <= this.inventory.lowStockThreshold) {
            this.inventory.status = 'low_stock';
        } else {
            this.inventory.status = 'in_stock';
        }
    }
    
    next();
});

// Virtual for formatted price
productSchema.virtual('formattedPrice').get(function() {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(this.price);
});

// Virtual for availability status
productSchema.virtual('availability').get(function() {
    if (this.inventory.quantity === 0) return 'Out of Stock';
    if (this.inventory.quantity <= this.inventory.lowStockThreshold) return 'Low Stock';
    return 'In Stock';
});

module.exports = mongoose.model("Product", productSchema);
