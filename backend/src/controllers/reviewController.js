const Review = require('../models/Review');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const asyncHandler = require('express-async-handler');

// @desc    Create a review
// @route   POST /api/restaurants/:id/reviews
// @access  Private/Customer
const createReview = asyncHandler(async (req, res) => {
    const { rating, comment, orderId } = req.body;
    const restaurantId = req.params.id;

    // Check if restaurant exists
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
        res.status(404);
        throw new Error('Restaurant not found');
    }

    // Check if order exists and belongs to user
    if (orderId) {
        const order = await Order.findById(orderId);
        if (!order || order.user.toString() !== req.user._id.toString()) {
            res.status(400);
            throw new Error('Invalid order');
        }
    }

    // Check if user already reviewed this restaurant
    const existingReview = await Review.findOne({
        user: req.user._id,
        restaurant: restaurantId,
    });

    if (existingReview) {
        res.status(400);
        throw new Error('You have already reviewed this restaurant');
    }

    const review = await Review.create({
        user: req.user._id,
        restaurant: restaurantId,
        order: orderId,
        rating,
        comment,
    });

    const populatedReview = await Review.findById(review._id).populate('user', 'name');
    res.status(201).json(populatedReview);
});

// @desc    Get restaurant reviews
// @route   GET /api/restaurants/:id/reviews
// @access  Public
const getRestaurantReviews = asyncHandler(async (req, res) => {
    const reviews = await Review.find({ restaurant: req.params.id })
        .populate('user', 'name')
        .sort({ createdAt: -1 });

    res.json(reviews);
});

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private/Customer (own review)
const updateReview = asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (!review) {
        res.status(404);
        throw new Error('Review not found');
    }

    // Check if user owns the review
    if (review.user.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('You can only update your own reviews');
    }

    review.rating = req.body.rating || review.rating;
    review.comment = req.body.comment || review.comment;

    const updatedReview = await review.save();
    const populatedReview = await Review.findById(updatedReview._id).populate('user', 'name');

    res.json(populatedReview);
});

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private/Customer (own review)
const deleteReview = asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (!review) {
        res.status(404);
        throw new Error('Review not found');
    }

    // Check if user owns the review
    if (review.user.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('You can only delete your own reviews');
    }

    await review.deleteOne();
    res.json({ message: 'Review deleted' });
});

// @desc    Add restaurant response to review
// @route   PUT /api/reviews/:id/response
// @access  Private/Restaurant Owner
const addReviewResponse = asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id).populate('restaurant');

    if (!review) {
        res.status(404);
        throw new Error('Review not found');
    }

    // Check if user owns the restaurant
    if (review.restaurant.owner.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('You can only respond to reviews of your restaurant');
    }

    review.response = {
        text: req.body.text,
        respondedAt: Date.now(),
    };

    const updatedReview = await review.save();
    const populatedReview = await Review.findById(updatedReview._id)
        .populate('user', 'name')
        .populate('restaurant', 'name');

    res.json(populatedReview);
});

module.exports = {
    createReview,
    getRestaurantReviews,
    updateReview,
    deleteReview,
    addReviewResponse,
};
