const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
    },
    images: [{
        type: String,
    }],
    address: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String },
        postalCode: { type: String, required: true },
        coordinates: {
            latitude: { type: Number },
            longitude: { type: Number },
        },
    },
    cuisineTypes: [{
        type: String,
        enum: ['Italian', 'Chinese', 'Indian', 'Mexican', 'Thai', 'Japanese', 'American', 'Mediterranean', 'Fast Food', 'Desserts', 'Beverages', 'Other'],
    }],
    openingHours: {
        monday: { open: String, close: String },
        tuesday: { open: String, close: String },
        wednesday: { open: String, close: String },
        thursday: { open: String, close: String },
        friday: { open: String, close: String },
        saturday: { open: String, close: String },
        sunday: { open: String, close: String },
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    isApproved: {
        type: Boolean,
        default: false,
    },
    isOpen: {
        type: Boolean,
        default: true,
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
    },
    totalReviews: {
        type: Number,
        default: 0,
    },
    deliveryTime: {
        type: String,
        default: '30-40 mins',
    },
    minimumOrder: {
        type: Number,
        default: 0,
    },
    deliveryFee: {
        type: Number,
        default: 2,
    },
}, {
    timestamps: true,
});

// Index for searching
restaurantSchema.index({ name: 'text', description: 'text' });
restaurantSchema.index({ cuisineTypes: 1 });
restaurantSchema.index({ isApproved: 1, isActive: 1 });

module.exports = mongoose.model('Restaurant', restaurantSchema);

