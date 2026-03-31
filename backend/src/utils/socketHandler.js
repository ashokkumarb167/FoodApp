const Notification = require('../models/Notification');

// Socket.io event handlers
const socketHandler = (io) => {
    io.on('connection', (socket) => {
        console.log('New client connected:', socket.id);

        // Join room based on user role and ID
        socket.on('join', ({ userId, role, restaurantId }) => {
            if (role === 'platform_admin' || role === 'admin') {
                socket.join('admin');
                console.log(`Admin joined: ${userId}`);
            } else if (role === 'restaurant_owner' && restaurantId) {
                socket.join(`restaurant_${restaurantId}`);
                console.log(`Restaurant owner joined: ${userId}, restaurant: ${restaurantId}`);
            } else if (role === 'rider') {
                socket.join(`rider_${userId}`);
                console.log(`Rider joined: ${userId}`);
            } else if (role === 'customer') {
                socket.join(`customer_${userId}`);
                console.log(`Customer joined: ${userId}`);
            }
        });

        // Leave room
        socket.on('leave', ({ userId, role, restaurantId }) => {
            if (role === 'platform_admin' || role === 'admin') {
                socket.leave('admin');
            } else if (role === 'restaurant_owner' && restaurantId) {
                socket.leave(`restaurant_${restaurantId}`);
            } else if (role === 'rider') {
                socket.leave(`rider_${userId}`);
            } else if (role === 'customer') {
                socket.leave(`customer_${userId}`);
            }
            console.log(`User left: ${userId}`);
        });

        // Rider location update
        socket.on('updateLocation', ({ riderId, latitude, longitude }) => {
            // Broadcast to admin
            io.to('admin').emit('riderLocationUpdated', {
                riderId,
                location: { latitude, longitude }
            });
        });

        // Mark notification as read
        socket.on('markNotificationRead', async ({ notificationId }) => {
            try {
                await Notification.findByIdAndUpdate(notificationId, { isRead: true });
            } catch (error) {
                console.error('Error marking notification as read:', error);
            }
        });

        // Disconnect
        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });

    return io;
};

module.exports = socketHandler;
