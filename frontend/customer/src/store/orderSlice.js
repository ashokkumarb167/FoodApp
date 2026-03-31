import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
import toast from 'react-hot-toast';

// Async thunks
export const placeOrder = createAsyncThunk(
    'orders/place',
    async (orderData, { rejectWithValue }) => {
        try {
            const response = await api.post('/orders', orderData);
            toast.success('Order placed successfully!');
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to place order');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

export const fetchMyOrders = createAsyncThunk(
    'orders/fetchMy',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/orders/myorders');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
        }
    }
);

export const fetchOrderById = createAsyncThunk(
    'orders/fetchById',
    async (orderId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/orders/${orderId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch order');
        }
    }
);

const orderSlice = createSlice({
    name: 'orders',
    initialState: {
        currentOrder: null,
        myOrders: [],
        loading: false,
        error: null,
    },
    reducers: {
        updateOrderStatus: (state, action) => {
            if (state.currentOrder && state.currentOrder._id === action.payload._id) {
                state.currentOrder = action.payload;
            }
            const index = state.myOrders.findIndex(o => o._id === action.payload._id);
            if (index !== -1) {
                state.myOrders[index] = action.payload;
            }
        },
        clearCurrentOrder: (state) => {
            state.currentOrder = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Place order
            .addCase(placeOrder.pending, (state) => {
                state.loading = true;
            })
            .addCase(placeOrder.fulfilled, (state, action) => {
                state.loading = false;
                state.currentOrder = action.payload;
                state.myOrders.unshift(action.payload);
            })
            .addCase(placeOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch my orders
            .addCase(fetchMyOrders.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchMyOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.myOrders = action.payload;
            })
            .addCase(fetchMyOrders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch order by ID
            .addCase(fetchOrderById.fulfilled, (state, action) => {
                state.currentOrder = action.payload;
            });
    },
});

export const { updateOrderStatus, clearCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;
