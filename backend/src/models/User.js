const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['customer', 'restaurant_owner', 'rider', 'admin', 'platform_admin'],
        default: 'customer'
    },
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant'
    },
    phone: { type: String, required: true, trim: true },
    addresses: [{
        label: { type: String, trim: true }, // e.g., "Home", "Office"
        addressLine: { type: String, required: true, trim: true },
        city: { type: String, trim: true },
        postalCode: { type: String, trim: true },
        isDefault: { type: Boolean, default: false }
    }],
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
