import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
import toast from 'react-hot-toast';

// Async thunks
export const fetchRiderProfile = createAsyncThunk(
    'profile/fetch',
    async (riderId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/riders/${riderId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch profile');
        }
    }
);

export const updateAvailability = createAsyncThunk(
    'profile/updateAvailability',
    async ({ riderId, isAvailable }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/riders/${riderId}/availability`, { isAvailable });
            toast.success(`You are now ${isAvailable ? 'available' : 'unavailable'}`);
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update availability');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

export const fetchEarnings = createAsyncThunk(
    'profile/fetchEarnings',
    async (riderId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/riders/${riderId}/earnings`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch earnings');
        }
    }
);

const profileSlice = createSlice({
    name: 'profile',
    initialState: {
        data: null,
        earnings: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchRiderProfile.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchRiderProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchRiderProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(updateAvailability.fulfilled, (state, action) => {
                state.data = action.payload;
            })
            .addCase(fetchEarnings.fulfilled, (state, action) => {
                state.earnings = action.payload;
            });
    },
});

export default profileSlice.reducer;
