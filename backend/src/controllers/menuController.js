const MenuItem = require('../models/MenuItem');
const Category = require('../models/Category');

// @desc    Create menu item
// @route   POST /api/menu
// @access  Restaurant Owner
const createMenuItem = async (req, res) => {
    try {
        const {
            category,
            restaurant,
            name,
            description,
            basePrice,
            images,
            variations,
            addons,
            isVeg,
            preparationTime
        } = req.body;

        // Verify category exists
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const menuItem = await MenuItem.create({
            category,
            restaurant,
            name,
            description,
            basePrice,
            images: images || [],
            variations: variations || [],
            addons: addons || [],
            isVeg: isVeg !== undefined ? isVeg : true,
            preparationTime: preparationTime || 15
        });

        const populatedItem = await MenuItem.findById(menuItem._id)
            .populate('category')
            .populate('restaurant', 'name');
        res.status(201).json(populatedItem);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all menu items (optionally filtered by restaurant)
// @route   GET /api/menu
// @access  Public
const getMenuItems = async (req, res) => {
    try {
        const { category, restaurant, isAvailable } = req.query;

        const filter = {};
        if (category) filter.category = category;
        if (restaurant) filter.restaurant = restaurant;
        if (isAvailable !== undefined) filter.isAvailable = isAvailable === 'true';

        const menuItems = await MenuItem.find(filter)
            .populate('category')
            .populate('restaurant', 'name')
            .sort({ createdAt: -1 });

        res.json(menuItems);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get menu items by category
// @route   GET /api/menu/category/:categoryId
// @access  Public
const getMenuItemsByCategory = async (req, res) => {
    try {
        const menuItems = await MenuItem.find({
            category: req.params.categoryId,
            isAvailable: true
        }).populate('category');

        res.json(menuItems);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get menu item by ID
// @route   GET /api/menu/:id
// @access  Public
const getMenuItemById = async (req, res) => {
    try {
        const menuItem = await MenuItem.findById(req.params.id)
            .populate('category')
            .populate('restaurant', 'name');

        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        res.json(menuItem);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update menu item
// @route   PUT /api/menu/:id
// @access  Admin
const updateMenuItem = async (req, res) => {
    try {
        const menuItem = await MenuItem.findById(req.params.id);

        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        const {
            category,
            name,
            description,
            basePrice,
            images,
            variations,
            addons,
            isVeg,
            isAvailable,
            preparationTime
        } = req.body;

        // Verify category if being updated
        if (category && category !== menuItem.category.toString()) {
            const categoryExists = await Category.findById(category);
            if (!categoryExists) {
                return res.status(404).json({ message: 'Category not found' });
            }
            menuItem.category = category;
        }

        menuItem.name = name || menuItem.name;
        menuItem.description = description !== undefined ? description : menuItem.description;
        menuItem.basePrice = basePrice || menuItem.basePrice;
        menuItem.images = images !== undefined ? images : menuItem.images;
        menuItem.variations = variations !== undefined ? variations : menuItem.variations;
        menuItem.addons = addons !== undefined ? addons : menuItem.addons;
        menuItem.isVeg = isVeg !== undefined ? isVeg : menuItem.isVeg;
        menuItem.isAvailable = isAvailable !== undefined ? isAvailable : menuItem.isAvailable;
        menuItem.preparationTime = preparationTime || menuItem.preparationTime;

        const updatedMenuItem = await menuItem.save();
        const populatedItem = await MenuItem.findById(updatedMenuItem._id).populate('category');

        res.json(populatedItem);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete menu item
// @route   DELETE /api/menu/:id
// @access  Admin
const deleteMenuItem = async (req, res) => {
    try {
        const menuItem = await MenuItem.findById(req.params.id);

        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        await menuItem.deleteOne();
        res.json({ message: 'Menu item deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Toggle menu item availability
// @route   PATCH /api/menu/:id/availability
// @access  Admin
const toggleAvailability = async (req, res) => {
    try {
        const menuItem = await MenuItem.findById(req.params.id);

        if (!menuItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        menuItem.isAvailable = !menuItem.isAvailable;
        await menuItem.save();

        res.json(menuItem);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    createMenuItem,
    getMenuItems,
    getMenuItemsByCategory,
    getMenuItemById,
    updateMenuItem,
    deleteMenuItem,
    toggleAvailability
};
