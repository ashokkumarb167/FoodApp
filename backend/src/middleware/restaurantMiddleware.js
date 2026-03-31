const asyncHandler = require('express-async-handler');
const Restaurant = require('../models/Restaurant');

// Check if user is restaurant owner
const isRestaurantOwner = asyncHandler(async (req, res, next) => {
    if (req.user && req.user.role === 'restaurant_owner') {
        next();
    } else {
        res.status(403);
        throw new Error('Access denied. Restaurant owners only.');
    }
});

// Check if user owns the specific restaurant
const ownsRestaurant = asyncHandler(async (req, res, next) => {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
        res.status(404);
        throw new Error('Restaurant not found');
    }

    if (restaurant.owner.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('You do not own this restaurant');
    }

    next();
});

// Check if restaurant is approved
const isApprovedRestaurant = asyncHandler(async (req, res, next) => {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
        res.status(404);
        throw new Error('Restaurant not found');
    }

    if (!restaurant.isApproved) {
        res.status(403);
        throw new Error('Restaurant is not approved yet');
    }

    next();
});

// Check if restaurant is currently open
const isRestaurantOpen = asyncHandler(async (req, res, next) => {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
        res.status(404);
        throw new Error('Restaurant not found');
    }

    if (!restaurant.isOpen) {
        res.status(400);
        throw new Error('Restaurant is currently closed');
    }

    next();
});

module.exports = {
    isRestaurantOwner,
    ownsRestaurant,
    isApprovedRestaurant,
    isRestaurantOpen,
};
