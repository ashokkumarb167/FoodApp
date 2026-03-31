import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
import toast from 'react-hot-toast';

// Async thunks
export const fetchRestaurantProfile = createAsyncThunk(
    'restaurant/fetchProfile',
    async (restaurantId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/restaurants/${restaurantId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch profile');
        }
    }
);

export const updateRestaurant = createAsyncThunk(
    'restaurant/update',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/restaurants/${id}`, data);
            toast.success('Restaurant updated successfully!');
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update restaurant');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

export const toggleRestaurantStatus = createAsyncThunk(
    'restaurant/toggleStatus',
    async (restaurantId, { rejectWithValue }) => {
        try {
            const response = await api.put(`/restaurants/${restaurantId}/status`);
            toast.success(`Restaurant is now ${response.data.isOpen ? 'open' : 'closed'}`);
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update status');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

const restaurantSlice = createSlice({
    name: 'restaurant',
    initialState: {
        profile: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchRestaurantProfile.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchRestaurantProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload;
            })
            .addCase(fetchRestaurantProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(updateRestaurant.fulfilled, (state, action) => {
                state.profile = action.payload;
            })
            .addCase(toggleRestaurantStatus.fulfilled, (state, action) => {
                state.profile = action.payload;
            });
    },
});

export default restaurantSlice.reducer;
