const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const recentlyViewedSchema = new Schema({
    user: { 
        type: Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    product: { 
        type: Schema.Types.ObjectId, 
        ref: 'Product', 
        required: true 
    },
    viewedAt: { 
        type: Date, 
        default: Date.now 
    }
}, {
    timestamps: true
});

// Create compound index for efficient queries
recentlyViewedSchema.index({ user: 1, product: 1 }, { unique: true });
recentlyViewedSchema.index({ user: 1, viewedAt: -1 });

// Automatically remove old entries (keep only last 50 per user)
recentlyViewedSchema.statics.cleanupOldViews = async function(userId) {
    const recentViews = await this.find({ user: userId })
        .sort({ viewedAt: -1 })
        .skip(50)
        .select('_id');
    
    if (recentViews.length > 0) {
        const idsToDelete = recentViews.map(view => view._id);
        await this.deleteMany({ _id: { $in: idsToDelete } });
    }
};

module.exports = mongoose.model("RecentlyViewed", recentlyViewedSchema);