const express = require('express');
const router = express.Router();
const {
    createCategory,
    getCategories,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
    reorderCategories
} = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// Public routes
router.get('/', getCategories);
router.get('/:id', getCategoryById);

// Admin routes
router.post('/', protect, isAdmin, createCategory);
router.get('/admin/all', protect, isAdmin, getAllCategories);
router.put('/reorder', protect, isAdmin, reorderCategories);
router.put('/:id', protect, isAdmin, updateCategory);
router.delete('/:id', protect, isAdmin, deleteCategory);

module.exports = router;
