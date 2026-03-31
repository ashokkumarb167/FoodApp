const express = require('express');
const router = express.Router();
const {
    getRiders,
    getRiderProfile,
    updateRiderProfile,
    updateRiderAvailability,
    getRiderEarnings,
    updateRiderLocation,
    getAvailableRiders
} = require('../controllers/riderController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin, isOwner } = require('../middleware/roleMiddleware');

// Admin routes
router.get('/', protect, isAdmin, getRiders);
router.get('/available', protect, isAdmin, getAvailableRiders);

// Rider routes (with owner check)
router.get('/:id', protect, isOwner('id'), getRiderProfile);
router.post('/:id/profile', protect, isOwner('id'), updateRiderProfile);
router.put('/:id/availability', protect, isOwner('id'), updateRiderAvailability);
router.get('/:id/earnings', protect, isOwner('id'), getRiderEarnings);
router.put('/:id/location', protect, isOwner('id'), updateRiderLocation);

module.exports = router;
