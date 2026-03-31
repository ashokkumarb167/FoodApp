# Admin Dashboard - Food Delivery Platform

Admin dashboard for managing the food delivery platform.

## Features

- 📊 **Dashboard** - Real-time statistics and overview
- 🏷️ **Categories** - Manage menu categories
- 🍕 **Menu Management** - CRUD operations for food items with variations and addons
- 📦 **Order Management** - Real-time order tracking and rider assignment
- 🏍️ **Rider Management** - View rider stats and availability
- 🔐 **Authentication** - Secure admin login
- 🔄 **Real-time Updates** - Socket.io integration for live order updates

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

The admin dashboard will be available at `http://localhost:3000`

## Default Login Credentials

- Email: admin@example.com
- Password: admin123

## Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   └── Layout/
│       ├── Layout.jsx
│       ├── Sidebar.jsx
│       └── Header.jsx
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── Categories.jsx
│   ├── MenuManagement.jsx
│   ├── OrderManagement.jsx
│   └── RiderManagement.jsx
├── services/
│   ├── api.js
│   └── socket.js
├── store/
│   ├── authSlice.js
│   ├── categorySlice.js
│   ├── menuSlice.js
│   ├── orderSlice.js
│   ├── riderSlice.js
│   └── store.js
├── App.jsx
├── main.jsx
└── index.css
```
