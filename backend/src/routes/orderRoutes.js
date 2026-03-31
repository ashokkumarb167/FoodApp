const express = require('express');
const router = express.Router();
const {
    addOrderItems,
    getOrderById,
    getMyOrders,
    getAllOrders,
    getRiderOrders,
    assignOrderToRider,
    updateOrderStatus,
    getOrdersByStatus
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin, isAdminOrRider, isCustomer } = require('../middleware/roleMiddleware');

// Customer routes
router.post('/', protect, isCustomer, addOrderItems);
router.get('/myorders', protect, isCustomer, getMyOrders);

// Admin routes
router.get('/', protect, isAdmin, getAllOrders);
router.get('/status/:status', protect, isAdmin, getOrdersByStatus);
router.put('/:id/assign', protect, isAdmin, assignOrderToRider);

// Admin or Rider routes
router.put('/:id/status', protect, isAdminOrRider, updateOrderStatus);

// Rider routes
router.get('/rider/:riderId', protect, getRiderOrders);

// Shared routes (with authorization check in controller)
router.get('/:id', protect, getOrderById);

module.exports = router;
