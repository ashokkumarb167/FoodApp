const mongoose = require('mongoose');

const riderProfileSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    currentLocation: {
        latitude: { type: Number },
        longitude: { type: Number }
    },
    totalDeliveries: {
        type: Number,
        default: 0
    },
    totalEarnings: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        default: 5.0,
        min: 0,
        max: 5
    },
    vehicleType: {
        type: String,
        enum: ['bike', 'scooter', 'bicycle', 'car'],
        default: 'bike'
    },
    vehicleNumber: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

// Index for finding available riders
riderProfileSchema.index({ isAvailable: 1 });

module.exports = mongoose.model('RiderProfile', riderProfileSchema);
