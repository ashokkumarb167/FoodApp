const mongoose = require('mongoose');

const imageSchema = mongoose.Schema({
    filename: {
        type: String,
        required: true,
        trim: true
    },
    contentType: {
        type: String,
        required: true,
        enum: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    },
    data: {
        type: String, // Base64 encoded image data
        required: true
    },
    size: {
        type: Number,
        required: true
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for faster queries
imageSchema.index({ uploadedBy: 1, createdAt: -1 });

module.exports = mongoose.model('Image', imageSchema);
