# Rider Web App - Food Delivery Platform

Rider-facing web application for managing deliveries and tracking earnings.

## Features

- 🏍️ **Dashboard** - View assigned orders and active deliveries
- 📦 **Order Management** - Update order status (Picked, Delivered)
- 💰 **Earnings** - Track total earnings and delivery history
- 👤 **Profile** - Manage availability status and view statistics
- 🔔 **Real-time Notifications** - Get notified of new order assignments
- 📊 **Statistics** - View total deliveries, earnings, and ratings

## Tech Stack

- React 18
- Vite
- Redux Toolkit
- React Router v6
- Tailwind CSS
- Axios
- Socket.io Client
- React Hot Toast
- Lucide React Icons

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
Create `.env` file with:
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

3. Run development server:
```bash
npm run dev
```

The rider app will be available at `http://localhost:3001`

## Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   └── Navbar.jsx
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── Earnings.jsx
│   └── Profile.jsx
├── services/
│   ├── api.js
│   └── socket.js
├── store/
│   ├── authSlice.js
│   ├── orderSlice.js
│   ├── profileSlice.js
│   └── store.js
├── App.jsx
├── main.jsx
└── index.css
```

## Key Features

- **Real-time Order Assignments**: Receive instant notifications when admin assigns orders
- **Status Updates**: Mark orders as "Picked Up" or "Delivered"
- **Availability Toggle**: Go online/offline to control order assignments
- **Earnings Tracking**: View total earnings and delivery history
- **Profile Management**: Update personal information and vehicle details
