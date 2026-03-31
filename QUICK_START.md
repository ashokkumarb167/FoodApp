# Quick Start Guide - Multi-Vendor Food Delivery Platform

## Prerequisites
- Node.js (v14+)
- MongoDB (running on localhost:27017 or MongoDB Atlas)
- npm or yarn

---

## 1. Start Backend Server

```bash
cd backend
npm install
npm start
```

Backend will run on: `http://localhost:5000`

---

## 2. Start Frontend Applications

### Platform Admin Dashboard (Port 3000)
```bash
cd frontend/admin
npm install
npm run dev
```
Access at: `http://localhost:3000`

### Restaurant Dashboard (Port 3002)
```bash
cd frontend/restaurant
npm install
npm run dev
```
Access at: `http://localhost:3002`

### Customer App (Port 3001)
```bash
cd frontend/customer
npm install
npm run dev
```
Access at: `http://localhost:3001`

### Rider App (Port 3003)
```bash
cd frontend/rider
npm install
npm run dev
```
Access at: `http://localhost:3003`

---

## 3. Initial Setup & Testing Flow

### Step 1: Create Platform Admin
**Using Postman:**
```
POST http://localhost:5000/api/auth/register
Body:
{
  "name": "Platform Admin",
  "email": "admin@platform.com",
  "password": "admin123",
  "phone": "1234567890",
  "role": "platform_admin"
}
```

### Step 2: Create Restaurant Owner & Restaurant
**Using Postman:**
```
POST http://localhost:5000/api/auth/register
Body:
{
  "name": "John's Restaurant",
  "email": "john@restaurant.com",
  "password": "password123",
  "phone": "9876543210",
  "role": "restaurant_owner"
}
```

**Login and get token:**
```
POST http://localhost:5000/api/auth/login
Body:
{
  "email": "john@restaurant.com",
  "password": "password123"
}
```

**Register Restaurant:**
```
POST http://localhost:5000/api/restaurants
Headers: Authorization: Bearer <token>
Body:
{
  "name": "Pizza Paradise",
  "description": "Best pizzas in town",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "postalCode": "10001"
  },
  "cuisineTypes": ["Italian", "Fast Food"],
  "deliveryTime": "30-40 mins",
  "minimumOrder": 15,
  "deliveryFee": 3.99
}
```

### Step 3: Approve Restaurant (Platform Admin)
**Login as admin, then:**
```
PUT http://localhost:5000/api/restaurants/:restaurantId/approve
Headers: Authorization: Bearer <admin_token>
Body:
{
  "isApproved": true
}
```

### Step 4: Add Menu Items (Restaurant Owner)
```
POST http://localhost:5000/api/menu
Headers: Authorization: Bearer <restaurant_token>
Body:
{
  "restaurant": "<restaurant_id>",
  "name": "Margherita Pizza",
  "description": "Classic pizza",
  "basePrice": 12.99,
  "isVeg": true
}
```

### Step 5: Create Customer & Place Order
**Register Customer:**
```
POST http://localhost:5000/api/auth/register
Body:
{
  "name": "Customer One",
  "email": "customer@example.com",
  "password": "password123",
  "phone": "5555555555",
  "role": "customer"
}
```

**Place Order:**
```
POST http://localhost:5000/api/orders
Headers: Authorization: Bearer <customer_token>
Body:
{
  "items": [
    {
      "menuItem": "<menu_item_id>",
      "quantity": 2,
      "itemTotal": 25.98
    }
  ],
  "deliveryAddress": "456 Oak Ave, NY 10002",
  "totalAmount": 29.97
}
```

---

## 4. Testing with Frontend Apps

### Platform Admin Dashboard
1. Login with platform admin credentials
2. Navigate to Restaurants page
3. Approve pending restaurants
4. View platform-wide orders and analytics

### Restaurant Dashboard
1. Login with restaurant owner credentials
2. Add menu items
3. View incoming orders (real-time via Socket.io)
4. Update order status (Pending → Accepted → Preparing)
5. Toggle restaurant open/closed status

### Customer App
1. Browse restaurants on home page
2. Click on a restaurant to view menu
3. Add items to cart
4. Proceed to checkout
5. Track order in real-time
6. Leave review after delivery

### Rider App
1. Login with rider credentials
2. View assigned orders
3. Update delivery status
4. Mark as delivered

---

## 5. Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/food-delivery
JWT_SECRET=your_jwt_secret_key_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### Frontend Apps (.env)
All frontend apps should have:
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 6. Postman Collection

Import the Postman testing guide and create these environment variables:
- `base_url`: http://localhost:5000/api
- `admin_token`: (from admin login)
- `restaurant_token`: (from restaurant owner login)
- `customer_token`: (from customer login)
- `restaurant_id`: (from restaurant creation)

---

## 7. Common Issues & Solutions

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` or check MongoDB Atlas connection string
- Update `MONGODB_URI` in backend `.env`

### Port Already in Use
- Kill process: `npx kill-port 5000` (or 3000, 3001, 3002, 3003)
- Or change port in respective config files

### CORS Errors
- Backend already configured for CORS
- Ensure frontend is using correct API URL

### Socket.io Not Working
- Check that backend Socket.io is initialized
- Verify frontend is connecting to correct Socket URL
- Check browser console for connection errors

---

## 8. Database Seeding (Optional)

Create a seed script to populate test data:

```javascript
// backend/seed.js
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Restaurant = require('./src/models/Restaurant');
// ... import other models

async function seed() {
  await mongoose.connect('mongodb://localhost:27017/food-delivery');
  
  // Create admin
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@platform.com',
    password: 'admin123',
    role: 'platform_admin'
  });
  
  // Create restaurant owner
  const owner = await User.create({
    name: 'Restaurant Owner',
    email: 'owner@restaurant.com',
    password: 'password123',
    role: 'restaurant_owner'
  });
  
  // Create restaurant
  const restaurant = await Restaurant.create({
    owner: owner._id,
    name: 'Test Restaurant',
    description: 'Test description',
    address: { street: '123 Main', city: 'NYC', postalCode: '10001' },
    cuisineTypes: ['Italian'],
    isApproved: true,
    isOpen: true
  });
  
  console.log('Database seeded!');
  process.exit(0);
}

seed();
```

Run: `node backend/seed.js`

---

## 9. Production Deployment Checklist

- [ ] Set strong JWT_SECRET
- [ ] Configure production MongoDB (MongoDB Atlas)
- [ ] Set up email service (Gmail, SendGrid, etc.)
- [ ] Configure CORS for production domains
- [ ] Build frontend apps: `npm run build`
- [ ] Deploy backend to Heroku/Railway/Render
- [ ] Deploy frontends to Vercel/Netlify
- [ ] Set up environment variables on hosting platforms
- [ ] Test complete flow in production

---

## 10. Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Multi-Vendor Platform                 │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Frontend Apps:                                          │
│  ├── Customer App (Port 3001)                           │
│  ├── Restaurant Dashboard (Port 3002)                   │
│  ├── Platform Admin (Port 3000)                         │
│  └── Rider App (Port 3003)                              │
│                                                          │
│  Backend API (Port 5000):                               │
│  ├── Authentication & Authorization                      │
│  ├── Restaurant Management                               │
│  ├── Menu Management (per restaurant)                   │
│  ├── Order Management                                    │
│  ├── Review System                                       │
│  ├── Real-time Updates (Socket.io)                      │
│  └── Email Notifications                                 │
│                                                          │
│  Database (MongoDB):                                     │
│  ├── Users (multi-role)                                 │
│  ├── Restaurants                                         │
│  ├── MenuItems (restaurant-scoped)                      │
│  ├── Orders (restaurant-scoped)                         │
│  └── Reviews                                             │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## Need Help?

Refer to:
- `postman_testing_guide.md` - Complete API documentation
- `multi_vendor_plan.md` - Implementation details
- Backend README files for specific features
