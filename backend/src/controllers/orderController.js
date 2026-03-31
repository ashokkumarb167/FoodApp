const Order = require('../models/Order');
const RiderProfile = require('../models/RiderProfile');
const Notification = require('../models/Notification');

// @desc    Place new order
// @route   POST /api/orders
// @access  Private (Customer)
const addOrderItems = async (req, res) => {
    try {
        const {
            items,
            deliveryAddress,
            totalAmount,
            customerNotes
        } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        // Get restaurant from first menu item
        const MenuItem = require('../models/MenuItem');
        const firstItem = await MenuItem.findById(items[0].menuItem);
        if (!firstItem) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        const order = new Order({
            user: req.user._id,
            restaurant: firstItem.restaurant,
            items,
            deliveryAddress,
            totalAmount,
            customerNotes,
            estimatedDeliveryTime: new Date(Date.now() + 45 * 60000) // 45 minutes from now
        });

        const createdOrder = await order.save();
        const populatedOrder = await Order.findById(createdOrder._id)
            .populate('user', 'name email phone')
            .populate('restaurant', 'name')
            .populate('items.menuItem');

        // Create notification for customer
        await Notification.create({
            user: req.user._id,
            type: 'order_placed',
            title: 'Order Placed',
            message: `Your order #${createdOrder._id.toString().slice(-6)} has been placed successfully`,
            relatedOrder: createdOrder._id
        });

        // Emit socket event to restaurant and admin
        if (req.app.get('io')) {
            const io = req.app.get('io');
            io.to(`restaurant_${firstItem.restaurant}`).emit('newOrder', populatedOrder);
            io.to('admin').emit('newOrder', populatedOrder);
        }

        res.status(201).json(populatedOrder);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'name email phone')
            .populate('restaurant', 'name')
            .populate('rider', 'name email phone')
            .populate('items.menuItem');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Check authorization
        if (
            req.user.role !== 'platform_admin' &&
            req.user.role !== 'admin' &&
            order.user._id.toString() !== req.user._id.toString() &&
            (!order.rider || order.rider._id.toString() !== req.user._id.toString())
        ) {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private (Customer)
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .populate('rider', 'name phone')
            .populate('items.menuItem')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Admin
const getAllOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const filter = {};
        if (status) filter.status = status;

        const orders = await Order.find(filter)
            .populate('user', 'name email phone')
            .populate('rider', 'name email phone')
            .populate('items.menuItem')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Order.countDocuments(filter);

        res.json({
            orders,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get rider's assigned orders
// @route   GET /api/orders/rider/:riderId
// @access  Admin, Rider (own orders)
const getRiderOrders = async (req, res) => {
    try {
        const { status } = req.query;

        const filter = { rider: req.params.riderId };
        if (status) filter.status = status;

        const orders = await Order.find(filter)
            .populate('user', 'name email phone')
            .populate('items.menuItem')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Assign order to rider
// @route   PUT /api/orders/:id/assign
// @access  Admin
const assignOrderToRider = async (req, res) => {
    try {
        const { riderId } = req.body;

        if (!riderId) {
            return res.status(400).json({ message: 'Rider ID is required' });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.status !== 'Pending' && order.status !== 'Accepted') {
            return res.status(400).json({ message: 'Order cannot be reassigned at this stage' });
        }

        // Check if rider exists and is available
        const riderProfile = await RiderProfile.findOne({ user: riderId });
        if (!riderProfile) {
            return res.status(404).json({ message: 'Rider profile not found' });
        }

        order.rider = riderId;
        order.status = 'Accepted';
        await order.save();

        const updatedOrder = await Order.findById(order._id)
            .populate('user', 'name email phone')
            .populate('rider', 'name email phone')
            .populate('items.menuItem');

        // Create notification for rider
        await Notification.create({
            user: riderId,
            type: 'order_assigned',
            title: 'New Order Assigned',
            message: `You have been assigned order #${order._id.toString().slice(-6)}`,
            relatedOrder: order._id
        });

        // Create notification for customer
        await Notification.create({
            user: order.user,
            type: 'order_accepted',
            title: 'Order Accepted',
            message: `Your order has been accepted and assigned to a rider`,
            relatedOrder: order._id
        });

        // Emit socket events
        if (req.app.get('io')) {
            const io = req.app.get('io');
            io.to(`rider_${riderId}`).emit('orderAssigned', updatedOrder);
            io.to(`customer_${order.user}`).emit('orderStatusUpdated', updatedOrder);
            io.to('admin').emit('orderUpdated', updatedOrder);
        }

        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Admin, Rider
const updateOrderStatus = async (req, res) => {
    try {
        const { status, riderNotes } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Validate status transition
        const validTransitions = {
            'Pending': ['Accepted', 'Cancelled'],
            'Accepted': ['Preparing', 'Cancelled'],
            'Preparing': ['Picked', 'Cancelled'],
            'Picked': ['Delivered', 'Cancelled'],
            'Delivered': [],
            'Cancelled': []
        };

        if (!validTransitions[order.status].includes(status)) {
            return res.status(400).json({
                message: `Cannot transition from ${order.status} to ${status}`
            });
        }

        order.status = status;
        if (riderNotes) order.riderNotes = riderNotes;

        if (status === 'Delivered') {
            order.deliveredAt = new Date();

            // Update rider earnings
            if (order.rider) {
                const riderProfile = await RiderProfile.findOne({ user: order.rider });
                if (riderProfile) {
                    riderProfile.totalDeliveries += 1;
                    riderProfile.totalEarnings += order.totalAmount * 0.1; // 10% commission
                    await riderProfile.save();
                }
            }
        }

        await order.save();

        const updatedOrder = await Order.findById(order._id)
            .populate('user', 'name email phone')
            .populate('rider', 'name email phone')
            .populate('items.menuItem');

        // Create notification for customer
        const notificationMessages = {
            'Accepted': 'Your order has been accepted',
            'Preparing': 'Your order is being prepared',
            'Picked': 'Your order has been picked up by the rider',
            'Delivered': 'Your order has been delivered',
            'Cancelled': 'Your order has been cancelled'
        };

        await Notification.create({
            user: order.user,
            type: `order_${status.toLowerCase()}`,
            title: `Order ${status}`,
            message: notificationMessages[status],
            relatedOrder: order._id
        });

        // Emit socket events
        if (req.app.get('io')) {
            const io = req.app.get('io');
            io.to(`customer_${order.user}`).emit('orderStatusUpdated', updatedOrder);
            if (order.rider) {
                io.to(`rider_${order.rider}`).emit('orderStatusUpdated', updatedOrder);
            }
            io.to('admin').emit('orderUpdated', updatedOrder);
        }

        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get orders by status
// @route   GET /api/orders/status/:status
// @access  Admin
const getOrdersByStatus = async (req, res) => {
    try {
        const orders = await Order.find({ status: req.params.status })
            .populate('user', 'name email phone')
            .populate('rider', 'name email phone')
            .populate('items.menuItem')
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    addOrderItems,
    getOrderById,
    getMyOrders,
    getAllOrders,
    getRiderOrders,
    assignOrderToRider,
    updateOrderStatus,
    getOrdersByStatus
};
