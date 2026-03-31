const User = require('../models/User');
const RiderProfile = require('../models/RiderProfile');
const Order = require('../models/Order');

// @desc    Get all riders
// @route   GET /api/riders
// @access  Admin
const getRiders = async (req, res) => {
    try {
        const riders = await User.find({ role: 'rider', isActive: true })
            .select('-password')
            .lean();

        // Get rider profiles
        const riderIds = riders.map(r => r._id);
        const profiles = await RiderProfile.find({ user: { $in: riderIds } });

        // Merge rider data with profiles
        const ridersWithProfiles = riders.map(rider => {
            const profile = profiles.find(p => p.user.toString() === rider._id.toString());
            return {
                ...rider,
                profile: profile || null
            };
        });

        res.json(ridersWithProfiles);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get rider profile
// @route   GET /api/riders/:id
// @access  Admin, Rider (own profile)
const getRiderProfile = async (req, res) => {
    try {
        const rider = await User.findById(req.params.id).select('-password');

        if (!rider || rider.role !== 'rider') {
            return res.status(404).json({ message: 'Rider not found' });
        }

        const profile = await RiderProfile.findOne({ user: req.params.id });

        res.json({
            ...rider.toObject(),
            profile: profile || null
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Create or update rider profile
// @route   POST /api/riders/:id/profile
// @access  Admin, Rider (own profile)
const updateRiderProfile = async (req, res) => {
    try {
        const { vehicleType, vehicleNumber } = req.body;

        let profile = await RiderProfile.findOne({ user: req.params.id });

        if (profile) {
            // Update existing profile
            profile.vehicleType = vehicleType || profile.vehicleType;
            profile.vehicleNumber = vehicleNumber || profile.vehicleNumber;
            await profile.save();
        } else {
            // Create new profile
            profile = await RiderProfile.create({
                user: req.params.id,
                vehicleType,
                vehicleNumber
            });
        }

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update rider availability
// @route   PUT /api/riders/:id/availability
// @access  Rider (own profile)
const updateRiderAvailability = async (req, res) => {
    try {
        const { isAvailable } = req.body;

        let profile = await RiderProfile.findOne({ user: req.params.id });

        if (!profile) {
            // Create profile if doesn't exist
            profile = await RiderProfile.create({
                user: req.params.id,
                isAvailable
            });
        } else {
            profile.isAvailable = isAvailable;
            await profile.save();
        }

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get rider earnings
// @route   GET /api/riders/:id/earnings
// @access  Admin, Rider (own)
const getRiderEarnings = async (req, res) => {
    try {
        const profile = await RiderProfile.findOne({ user: req.params.id });

        if (!profile) {
            return res.status(404).json({ message: 'Rider profile not found' });
        }

        // Get completed orders
        const completedOrders = await Order.find({
            rider: req.params.id,
            status: 'Delivered'
        }).sort({ deliveredAt: -1 });

        res.json({
            totalEarnings: profile.totalEarnings,
            totalDeliveries: profile.totalDeliveries,
            rating: profile.rating,
            completedOrders: completedOrders.map(order => ({
                _id: order._id,
                totalAmount: order.totalAmount,
                deliveredAt: order.deliveredAt,
                earning: (order.totalAmount * 0.1).toFixed(2) // 10% commission example
            }))
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update rider location
// @route   PUT /api/riders/:id/location
// @access  Rider (own)
const updateRiderLocation = async (req, res) => {
    try {
        const { latitude, longitude } = req.body;

        if (!latitude || !longitude) {
            return res.status(400).json({ message: 'Latitude and longitude are required' });
        }

        let profile = await RiderProfile.findOne({ user: req.params.id });

        if (!profile) {
            profile = await RiderProfile.create({
                user: req.params.id,
                currentLocation: { latitude, longitude }
            });
        } else {
            profile.currentLocation = { latitude, longitude };
            await profile.save();
        }

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get available riders
// @route   GET /api/riders/available
// @access  Admin
const getAvailableRiders = async (req, res) => {
    try {
        const availableProfiles = await RiderProfile.find({ isAvailable: true })
            .populate('user', 'name email phone');

        res.json(availableProfiles);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getRiders,
    getRiderProfile,
    updateRiderProfile,
    updateRiderAvailability,
    getRiderEarnings,
    updateRiderLocation,
    getAvailableRiders
};
