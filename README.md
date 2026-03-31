# Food Delivery App

A full-stack food delivery application built with the MERN stack (MongoDB, Express, React, Node.js).

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Redux Toolkit, Axios
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT Auth

## Prerequisites
- Node.js (v14 or higher)
- MongoDB installed and running locally

## Setup Instructions

### 1. Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:5000`.

### 2. Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The app will typically start on `http://localhost:5173`.

## Features
- User Authentication (Login/Register)
- Browse Restaurants
- View Menu & Restaurant Details
- Add to Cart (Simulated)
- Protected Routes

## API Endpoints
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id` - Get restaurant details
- `GET /api/menu/:restaurantId` - Get menu for a restaurant
