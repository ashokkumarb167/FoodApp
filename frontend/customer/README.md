# Customer Web App - Food Delivery Platform

Customer-facing web application for browsing menu and ordering food.

## Features

- 🍕 **Browse Menu** - View all food items with categories
- 🔍 **Search** - Find your favorite dishes quickly
- 🛒 **Shopping Cart** - Add items with variations and addons
- 💾 **Persistent Cart** - Cart saved to localStorage
- 📦 **Order Placement** - Easy checkout process
- 📍 **Order Tracking** - Real-time order status updates
- 📜 **Order History** - View past orders
- 🔐 **Authentication** - Secure login and registration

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

The customer app will be available at `http://localhost:5173`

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
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Cart.jsx
│   ├── Checkout.jsx
│   ├── OrderTracking.jsx
│   └── OrderHistory.jsx
├── services/
│   ├── api.js
│   └── socket.js
├── store/
│   ├── authSlice.js
│   ├── menuSlice.js
│   ├── cartSlice.js
│   ├── orderSlice.js
│   └── store.js
├── App.jsx
├── main.jsx
└── index.css
```
