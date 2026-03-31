import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// Async thunks
export const fetchRestaurants = createAsyncThunk(
    'restaurants/fetchAll',
    async (filters = {}, { rejectWithValue }) => {
        try {
            const params = new URLSearchParams();
            if (filters.search) params.append('search', filters.search);
            if (filters.cuisine) params.append('cuisine', filters.cuisine);
            if (filters.sort) params.append('sort', filters.sort);

            const response = await api.get(`/restaurants?${params.toString()}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch restaurants');
        }
    }
);

export const fetchRestaurantById = createAsyncThunk(
    'restaurants/fetchById',
    async (id, { rejectWithValue }) => {
        try {
            const response = await api.get(`/restaurants/${id}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch restaurant');
        }
    }
);

export const fetchRestaurantReviews = createAsyncThunk(
    'restaurants/fetchReviews',
    async (restaurantId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/restaurants/${restaurantId}/reviews`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch reviews');
        }
    }
);

const restaurantSlice = createSlice({
    name: 'restaurants',
    initialState: {
        items: [],
        selectedRestaurant: null,
        reviews: [],
        loading: false,
        error: null,
    },
    reducers: {
        clearSelectedRestaurant: (state) => {
            state.selectedRestaurant = null;
            state.reviews = [];
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchRestaurants.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchRestaurants.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchRestaurants.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchRestaurantById.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchRestaurantById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedRestaurant = action.payload;
            })
            .addCase(fetchRestaurantById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(fetchRestaurantReviews.fulfilled, (state, action) => {
                state.reviews = action.payload;
            });
    },
});

export const { clearSelectedRestaurant } = restaurantSlice.actions;
export default restaurantSlice.reducer;
