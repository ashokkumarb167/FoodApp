import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import orderReducer from './orderSlice';
import riderReducer from './riderSlice';
import restaurantReducer from './restaurantSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        orders: orderReducer,
        riders: riderReducer,
        restaurants: restaurantReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});
