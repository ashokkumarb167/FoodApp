const Restaurant = require('../models/Restaurant');
const asyncHandler = require('express-async-handler');

// @desc    Register a new restaurant
// @route   POST /api/restaurants
// @access  Private/Restaurant Owner
const registerRestaurant = asyncHandler(async (req, res) => {
    const {
        name,
        description,
        images,
        address,
        cuisineTypes,
        openingHours,
        deliveryTime,
        minimumOrder,
        deliveryFee,
    } = req.body;

    const restaurant = await Restaurant.create({
        owner: req.user._id,
        name,
        description,
        images,
        address,
        cuisineTypes,
        openingHours,
        deliveryTime,
        minimumOrder,
        deliveryFee,
        isApproved: false, // Requires admin approval
    });

    // Update user's restaurant reference
    req.user.restaurant = restaurant._id;
    await req.user.save();

    res.status(201).json(restaurant);
});

// @desc    Get all approved restaurants
// @route   GET /api/restaurants
// @access  Public
const getRestaurants = asyncHandler(async (req, res) => {
    const { cuisine, search, sortBy } = req.query;

    let query = { isApproved: true, isActive: true };

    if (cuisine) {
        query.cuisineTypes = cuisine;
    }

    if (search) {
        query.$text = { $search: search };
    }

    let restaurants = await Restaurant.find(query).populate('owner', 'name email');

    // Sorting
    if (sortBy === 'rating') {
        restaurants.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'deliveryTime') {
        restaurants.sort((a, b) => parseInt(a.deliveryTime) - parseInt(b.deliveryTime));
    }

    res.json(restaurants);
});

// @desc    Get restaurant by ID
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurantById = asyncHandler(async (req, res) => {
    const restaurant = await Restaurant.findById(req.params.id).populate('owner', 'name email phone');

    if (restaurant) {
        res.json(restaurant);
    } else {
        res.status(404);
        throw new Error('Restaurant not found');
    }
});

// @desc    Update restaurant
// @route   PUT /api/restaurants/:id
// @access  Private/Restaurant Owner
const updateRestaurant = asyncHandler(async (req, res) => {
    const restaurant = await Restaurant.findById(req.params.id);

    if (restaurant) {
        restaurant.name = req.body.name || restaurant.name;
        restaurant.description = req.body.description || restaurant.description;
        restaurant.images = req.body.images || restaurant.images;
        restaurant.address = req.body.address || restaurant.address;
        restaurant.cuisineTypes = req.body.cuisineTypes || restaurant.cuisineTypes;
        restaurant.openingHours = req.body.openingHours || restaurant.openingHours;
        restaurant.deliveryTime = req.body.deliveryTime || restaurant.deliveryTime;
        restaurant.minimumOrder = req.body.minimumOrder ?? restaurant.minimumOrder;
        restaurant.deliveryFee = req.body.deliveryFee ?? restaurant.deliveryFee;

        const updatedRestaurant = await restaurant.save();
        res.json(updatedRestaurant);
    } else {
        res.status(404);
        throw new Error('Restaurant not found');
    }
});

// @desc    Toggle restaurant open/closed status
// @route   PUT /api/restaurants/:id/status
// @access  Private/Restaurant Owner
const toggleRestaurantStatus = asyncHandler(async (req, res) => {
    const restaurant = await Restaurant.findById(req.params.id);

    if (restaurant) {
        restaurant.isOpen = !restaurant.isOpen;
        const updatedRestaurant = await restaurant.save();
        res.json(updatedRestaurant);
    } else {
        res.status(404);
        throw new Error('Restaurant not found');
    }
});

// @desc    Approve restaurant
// @route   PUT /api/restaurants/:id/approve
// @access  Private/Platform Admin
const approveRestaurant = asyncHandler(async (req, res) => {
    const restaurant = await Restaurant.findById(req.params.id);

    if (restaurant) {
        restaurant.isApproved = req.body.isApproved;
        const updatedRestaurant = await restaurant.save();
        res.json(updatedRestaurant);
    } else {
        res.status(404);
        throw new Error('Restaurant not found');
    }
});

// @desc    Get restaurant orders
// @route   GET /api/restaurants/:id/orders
// @access  Private/Restaurant Owner
const getRestaurantOrders = asyncHandler(async (req, res) => {
    const Order = require('../models/Order');
    const { status } = req.query;

    let query = { restaurant: req.params.id };
    if (status) {
        query.status = status;
    }

    const orders = await Order.find(query)
        .populate('user', 'name email phone')
        .populate('rider', 'name phone')
        .populate('items.menuItem', 'name')
        .sort({ createdAt: -1 });

    res.json(orders);
});

// @desc    Get restaurant statistics
// @route   GET /api/restaurants/:id/stats
// @access  Private/Restaurant Owner
const getRestaurantStats = asyncHandler(async (req, res) => {
    const Order = require('../models/Order');

    const totalOrders = await Order.countDocuments({
        restaurant: req.params.id,
        status: 'Delivered'
    });

    const revenue = await Order.aggregate([
        { $match: { restaurant: mongoose.Types.ObjectId(req.params.id), status: 'Delivered' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const totalRevenue = revenue.length > 0 ? revenue[0].total : 0;

    res.json({
        totalOrders,
        totalRevenue,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
    });
});

module.exports = {
    registerRestaurant,
    getRestaurants,
    getRestaurantById,
    updateRestaurant,
    toggleRestaurantStatus,
    approveRestaurant,
    getRestaurantOrders,
    getRestaurantStats,
};
