const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams to access :id from parent router
const {
    createReview,
    getRestaurantReviews,
    updateReview,
    deleteReview,
    addReviewResponse,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { isCustomer } = require('../middleware/roleMiddleware');

// Routes for /api/restaurants/:id/reviews
router.route('/')
    .get(getRestaurantReviews)
    .post(protect, isCustomer, createReview);

// Routes for /api/reviews/:id
router.route('/:id')
    .put(protect, updateReview)
    .delete(protect, deleteReview);

router.put('/:id/response', protect, addReviewResponse);

module.exports = router;
