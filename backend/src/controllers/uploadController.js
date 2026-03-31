const multer = require('multer');
const Image = require('../models/Image');

// Configure memory storage (instead of disk storage)
const storage = multer.memoryStorage();

// File filter
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'));
    }
};

// @desc    Upload single image
// @route   POST /api/upload/image
// @access  Admin
const uploadImage = async (req, res) => {
    try {
        const upload = multer({
            storage: storage,
            limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
            fileFilter: fileFilter
        }).single('image');

        upload(req, res, async function (err) {
            if (err instanceof multer.MulterError) {
                return res.status(400).json({ message: 'File upload error', error: err.message });
            } else if (err) {
                return res.status(400).json({ message: err.message });
            }

            if (!req.file) {
                return res.status(400).json({ message: 'No file uploaded' });
            }

            try {
                // Convert buffer to base64
                const base64Data = req.file.buffer.toString('base64');

                // Save to MongoDB
                const image = await Image.create({
                    filename: req.file.originalname,
                    contentType: req.file.mimetype,
                    data: base64Data,
                    size: req.file.size,
                    uploadedBy: req.user._id
                });

                res.json({
                    message: 'Image uploaded successfully',
                    imageId: image._id,
                    imageUrl: `/api/upload/image/${image._id}`,
                    filename: image.filename,
                    size: image.size
                });
            } catch (dbError) {
                res.status(500).json({ message: 'Database error', error: dbError.message });
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Upload multiple images
// @route   POST /api/upload/images
// @access  Admin
const uploadMultipleImages = async (req, res) => {
    try {
        const upload = multer({
            storage: storage,
            limits: { fileSize: 5 * 1024 * 1024 },
            fileFilter: fileFilter
        }).array('images', 5); // Max 5 images

        upload(req, res, async function (err) {
            if (err instanceof multer.MulterError) {
                return res.status(400).json({ message: 'File upload error', error: err.message });
            } else if (err) {
                return res.status(400).json({ message: err.message });
            }

            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ message: 'No files uploaded' });
            }

            try {
                // Save all images to MongoDB
                const imagePromises = req.files.map(file => {
                    const base64Data = file.buffer.toString('base64');
                    return Image.create({
                        filename: file.originalname,
                        contentType: file.mimetype,
                        data: base64Data,
                        size: file.size,
                        uploadedBy: req.user._id
                    });
                });

                const images = await Promise.all(imagePromises);

                res.json({
                    message: 'Images uploaded successfully',
                    images: images.map(img => ({
                        imageId: img._id,
                        imageUrl: `/api/upload/image/${img._id}`,
                        filename: img.filename,
                        size: img.size
                    }))
                });
            } catch (dbError) {
                res.status(500).json({ message: 'Database error', error: dbError.message });
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get image by ID
// @route   GET /api/upload/image/:id
// @access  Public
const getImage = async (req, res) => {
    try {
        const image = await Image.findById(req.params.id);

        if (!image) {
            return res.status(404).json({ message: 'Image not found' });
        }

        // Convert base64 back to buffer
        const imageBuffer = Buffer.from(image.data, 'base64');

        // Set appropriate headers
        res.set('Content-Type', image.contentType);
        res.set('Content-Length', imageBuffer.length);
        res.set('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year

        // Send image
        res.send(imageBuffer);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete image
// @route   DELETE /api/upload/image/:id
// @access  Admin
const deleteImage = async (req, res) => {
    try {
        const image = await Image.findById(req.params.id);

        if (!image) {
            return res.status(404).json({ message: 'Image not found' });
        }

        await Image.findByIdAndDelete(req.params.id);

        res.json({ message: 'Image deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    uploadImage,
    uploadMultipleImages,
    getImage,
    deleteImage
};
