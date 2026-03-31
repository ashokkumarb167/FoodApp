const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Send order confirmation email
const sendOrderConfirmation = async (userEmail, orderDetails) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: 'Order Confirmation - Food Delivery',
            html: `
                <h2>Order Confirmation</h2>
                <p>Thank you for your order!</p>
                <h3>Order Details:</h3>
                <p><strong>Order ID:</strong> #${orderDetails._id.toString().slice(-6)}</p>
                <p><strong>Total Amount:</strong> $${orderDetails.totalAmount}</p>
                <p><strong>Delivery Address:</strong> ${orderDetails.deliveryAddress}</p>
                <h3>Items:</h3>
                <ul>
                    ${orderDetails.items.map(item => `
                        <li>${item.menuItem.name} x ${item.quantity} - $${item.itemTotal}</li>
                    `).join('')}
                </ul>
                <p>Your order will be delivered soon!</p>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Order confirmation email sent to:', userEmail);
    } catch (error) {
        console.error('Error sending order confirmation email:', error);
    }
};

// Send order status update email
const sendOrderStatusUpdate = async (userEmail, orderDetails, status) => {
    try {
        const statusMessages = {
            'Accepted': 'Your order has been accepted and will be prepared soon.',
            'Preparing': 'Your order is being prepared.',
            'Picked': 'Your order has been picked up by the delivery rider.',
            'Delivered': 'Your order has been delivered. Enjoy your meal!',
            'Cancelled': 'Your order has been cancelled.'
        };

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: `Order ${status} - Food Delivery`,
            html: `
                <h2>Order Status Update</h2>
                <p><strong>Order ID:</strong> #${orderDetails._id.toString().slice(-6)}</p>
                <p><strong>Status:</strong> ${status}</p>
                <p>${statusMessages[status]}</p>
                <p>Thank you for choosing us!</p>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Order status update email sent to:', userEmail);
    } catch (error) {
        console.error('Error sending order status update email:', error);
    }
};

// Send rider assignment notification
const sendRiderAssignment = async (riderEmail, orderDetails) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: riderEmail,
            subject: 'New Order Assigned - Food Delivery',
            html: `
                <h2>New Order Assigned</h2>
                <p>You have been assigned a new delivery order.</p>
                <h3>Order Details:</h3>
                <p><strong>Order ID:</strong> #${orderDetails._id.toString().slice(-6)}</p>
                <p><strong>Delivery Address:</strong> ${orderDetails.deliveryAddress}</p>
                <p><strong>Customer:</strong> ${orderDetails.user.name}</p>
                <p><strong>Customer Phone:</strong> ${orderDetails.user.phone}</p>
                <p>Please pick up and deliver the order as soon as possible.</p>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Rider assignment email sent to:', riderEmail);
    } catch (error) {
        console.error('Error sending rider assignment email:', error);
    }
};

module.exports = {
    sendOrderConfirmation,
    sendOrderStatusUpdate,
    sendRiderAssignment
};
