const express = require('express');
const router = express.Router();
const {
    registerRestaurant,
    getRestaurants,
    getRestaurantById,
    updateRestaurant,
    toggleRestaurantStatus,
    approveRestaurant,
    getRestaurantOrders,
    getRestaurantStats,
} = require('../controllers/restaurantController');
const { protect } = require('../middleware/authMiddleware');
const { isPlatformAdmin } = require('../middleware/roleMiddleware');
const { isRestaurantOwner, ownsRestaurant } = require('../middleware/restaurantMiddleware');

// Public routes
router.get('/', getRestaurants);
router.get('/:id', getRestaurantById);

// Restaurant owner routes
router.post('/', protect, isRestaurantOwner, registerRestaurant);
router.put('/:id', protect, ownsRestaurant, updateRestaurant);
router.put('/:id/status', protect, ownsRestaurant, toggleRestaurantStatus);
router.get('/:id/orders', protect, ownsRestaurant, getRestaurantOrders);
router.get('/:id/stats', protect, ownsRestaurant, getRestaurantStats);

// Platform admin routes
router.put('/:id/approve', protect, isPlatformAdmin, approveRestaurant);

module.exports = router;
