import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
import toast from 'react-hot-toast';

// Async thunks
export const fetchRestaurantOrders = createAsyncThunk(
    'orders/fetchRestaurant',
    async (restaurantId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/restaurants/${restaurantId}/orders`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
        }
    }
);

export const updateOrderStatus = createAsyncThunk(
    'orders/updateStatus',
    async ({ orderId, status }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/orders/${orderId}/status`, { status });
            toast.success('Order status updated!');
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update status');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

const orderSlice = createSlice({
    name: 'orders',
    initialState: {
        items: [],
        loading: false,
        error: null,
    },
    reducers: {
        addNewOrder: (state, action) => {
            state.items.unshift(action.payload);
        },
        updateOrder: (state, action) => {
            const index = state.items.findIndex(o => o._id === action.payload._id);
            if (index !== -1) {
                state.items[index] = action.payload;
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchRestaurantOrders.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchRestaurantOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchRestaurantOrders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(updateOrderStatus.fulfilled, (state, action) => {
                const index = state.items.findIndex(o => o._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            });
    },
});

export const { addNewOrder, updateOrder } = orderSlice.actions;
export default orderSlice.reducer;
