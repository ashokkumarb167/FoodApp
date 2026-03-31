import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
import toast from 'react-hot-toast';

// Async thunks
export const fetchAllRestaurants = createAsyncThunk(
    'restaurants/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/restaurants');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch restaurants');
        }
    }
);

export const approveRestaurant = createAsyncThunk(
    'restaurants/approve',
    async ({ id, isApproved }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/restaurants/${id}/approve`, { isApproved });
            toast.success(`Restaurant ${isApproved ? 'approved' : 'rejected'}!`);
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update restaurant');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

const restaurantSlice = createSlice({
    name: 'restaurants',
    initialState: {
        items: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchAllRestaurants.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchAllRestaurants.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchAllRestaurants.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(approveRestaurant.fulfilled, (state, action) => {
                const index = state.items.findIndex(r => r._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            });
    },
});

export default restaurantSlice.reducer;
