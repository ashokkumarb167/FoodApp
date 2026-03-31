const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true,
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    comment: {
        type: String,
        required: true,
    },
    response: {
        text: String,
        respondedAt: Date,
    },
}, {
    timestamps: true,
});

// Index for efficient queries
reviewSchema.index({ restaurant: 1, createdAt: -1 });
reviewSchema.index({ user: 1 });

// Update restaurant rating when review is saved
reviewSchema.post('save', async function () {
    const Restaurant = mongoose.model('Restaurant');
    const reviews = await mongoose.model('Review').find({ restaurant: this.restaurant });

    const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

    await Restaurant.findByIdAndUpdate(this.restaurant, {
        rating: avgRating,
        totalReviews: reviews.length,
    });
});

module.exports = mongoose.model('Review', reviewSchema);

