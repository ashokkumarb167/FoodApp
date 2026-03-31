const express = require('express');
const router = express.Router();
const {
    createMenuItem,
    getMenuItems,
    getMenuItemsByCategory,
    getMenuItemById,
    updateMenuItem,
    deleteMenuItem,
    toggleAvailability
} = require('../controllers/menuController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// Public routes
router.get('/', getMenuItems);
router.get('/category/:categoryId', getMenuItemsByCategory);
router.get('/:id', getMenuItemById);

// Admin routes
router.post('/', protect, isAdmin, createMenuItem);
router.put('/:id', protect, isAdmin, updateMenuItem);
router.delete('/:id', protect, isAdmin, deleteMenuItem);
router.patch('/:id/availability', protect, isAdmin, toggleAvailability);

module.exports = router;
