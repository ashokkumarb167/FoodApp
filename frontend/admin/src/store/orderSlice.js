import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
import toast from 'react-hot-toast';

// Async thunks
export const fetchOrders = createAsyncThunk(
    'orders/fetchAll',
    async ({ status, page = 1 } = {}, { rejectWithValue }) => {
        try {
            const params = new URLSearchParams();
            if (status) params.append('status', status);
            params.append('page', page);

            const response = await api.get(`/orders?${params.toString()}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
        }
    }
);

export const assignOrderToRider = createAsyncThunk(
    'orders/assignRider',
    async ({ orderId, riderId }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/orders/${orderId}/assign`, { riderId });
            toast.success('Order assigned to rider successfully');
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to assign order');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

export const updateOrderStatus = createAsyncThunk(
    'orders/updateStatus',
    async ({ orderId, status }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/orders/${orderId}/status`, { status });
            toast.success('Order status updated successfully');
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update order status');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

const orderSlice = createSlice({
    name: 'orders',
    initialState: {
        items: [],
        totalPages: 1,
        currentPage: 1,
        total: 0,
        loading: false,
        error: null,
        selectedStatus: null,
    },
    reducers: {
        setSelectedStatus: (state, action) => {
            state.selectedStatus = action.payload;
        },
        addNewOrder: (state, action) => {
            state.items.unshift(action.payload);
            state.total += 1;
        },
        updateOrder: (state, action) => {
            const index = state.items.findIndex(item => item._id === action.payload._id);
            if (index !== -1) {
                state.items[index] = action.payload;
            }
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch orders
            .addCase(fetchOrders.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.orders;
                state.totalPages = action.payload.totalPages;
                state.currentPage = action.payload.currentPage;
                state.total = action.payload.total;
            })
            .addCase(fetchOrders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Assign rider
            .addCase(assignOrderToRider.fulfilled, (state, action) => {
                const index = state.items.findIndex(item => item._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            })
            // Update status
            .addCase(updateOrderStatus.fulfilled, (state, action) => {
                const index = state.items.findIndex(item => item._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            });
    },
});

export const { setSelectedStatus, addNewOrder, updateOrder } = orderSlice.actions;
export default orderSlice.reducer;
