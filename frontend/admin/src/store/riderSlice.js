import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// Async thunks
export const fetchRiders = createAsyncThunk(
    'riders/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/riders');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch riders');
        }
    }
);

export const fetchAvailableRiders = createAsyncThunk(
    'riders/fetchAvailable',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/riders/available');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch available riders');
        }
    }
);

const riderSlice = createSlice({
    name: 'riders',
    initialState: {
        items: [],
        availableRiders: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch all riders
            .addCase(fetchRiders.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchRiders.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchRiders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch available riders
            .addCase(fetchAvailableRiders.fulfilled, (state, action) => {
                state.availableRiders = action.payload;
            });
    },
});

export default riderSlice.reducer;
