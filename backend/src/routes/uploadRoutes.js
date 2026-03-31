const express = require('express');
const router = express.Router();
const {
    uploadImage,
    uploadMultipleImages,
    getImage,
    deleteImage
} = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// Public route for getting images
router.get('/image/:id', getImage);

// Admin-only routes
router.post('/image', protect, isAdmin, uploadImage);
router.post('/images', protect, isAdmin, uploadMultipleImages);
router.delete('/image/:id', protect, isAdmin, deleteImage);

module.exports = router;
