# Restaurant Dashboard - Food Delivery Platform

Restaurant owner dashboard for managing menu, orders, and restaurant profile.

## Features

- 🏪 **Restaurant Registration** - Register and manage restaurant profile
- 📋 **Menu Management** - Full CRUD operations for menu items
- 📦 **Order Management** - View and update order status
- 🔔 **Real-time Notifications** - Get notified of new orders instantly
- 📊 **Dashboard** - View statistics and recent orders
- ⚙️ **Restaurant Settings** - Update delivery time, fees, and information
- 🔄 **Status Toggle** - Open/close restaurant with one click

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

The restaurant dashboard will be available at `http://localhost:3002`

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
│   ├── Register.jsx
│   ├── Dashboard.jsx
│   ├── MenuManagement.jsx
│   ├── Orders.jsx
│   └── RestaurantProfile.jsx
├── services/
│   ├── api.js
│   └── socket.js
├── store/
│   ├── authSlice.js
│   ├── restaurantSlice.js
│   ├── menuSlice.js
│   ├── orderSlice.js
│   └── store.js
├── App.jsx
├── main.jsx
└── index.css
```

## Key Features

- **Real-time Order Notifications**: Receive instant notifications when customers place orders
- **Menu Management**: Add, edit, delete, and toggle availability of menu items
- **Order Processing**: Accept orders and update status (Accepted → Preparing)
- **Restaurant Status**: Toggle restaurant open/closed status
- **Profile Management**: Update restaurant information, delivery time, and fees
- **Dashboard Analytics**: View pending orders, revenue, and completed orders

## User Flow

1. **Registration**: Restaurant owner registers with restaurant details
2. **Approval**: Wait for platform admin approval
3. **Menu Setup**: Add menu items with prices and descriptions
4. **Receive Orders**: Get real-time notifications for new orders
5. **Process Orders**: Accept and prepare orders
6. **Track Performance**: View statistics and analytics
