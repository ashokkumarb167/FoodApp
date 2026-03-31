const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/riders', require('./routes/riderRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/restaurants', require('./routes/restaurantRoutes'));
app.use('/api/restaurants/:id/reviews', require('./routes/reviewRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));

app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Food Delivery API' });
});

module.exports = app;
