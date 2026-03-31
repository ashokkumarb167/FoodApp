const http = require('http');
const app = require('./app');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const socketIO = require('socket.io');
const socketHandler = require('./utils/socketHandler');

dotenv.config();

const PORT = process.env.PORT || 5000;

connectDB();

// Create HTTP server
const server = http.createServer(app);

// Setup Socket.io
const io = socketIO(server, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true
    }
});

// Initialize socket handler
socketHandler(io);

// Make io accessible to routes
app.set('io', io);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
