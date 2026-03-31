import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
import toast from 'react-hot-toast';

// Async thunks
export const fetchMenuItems = createAsyncThunk(
    'menu/fetchItems',
    async (restaurantId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/menu?restaurant=${restaurantId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch menu');
        }
    }
);

export const createMenuItem = createAsyncThunk(
    'menu/create',
    async (data, { rejectWithValue }) => {
        try {
            const response = await api.post('/menu', data);
            toast.success('Menu item created!');
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create item');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

export const updateMenuItem = createAsyncThunk(
    'menu/update',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/menu/${id}`, data);
            toast.success('Menu item updated!');
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update item');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

export const deleteMenuItem = createAsyncThunk(
    'menu/delete',
    async (id, { rejectWithValue }) => {
        try {
            await api.delete(`/menu/${id}`);
            toast.success('Menu item deleted!');
            return id;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete item');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

export const toggleAvailability = createAsyncThunk(
    'menu/toggleAvailability',
    async (id, { rejectWithValue }) => {
        try {
            const response = await api.patch(`/menu/${id}/availability`);
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update availability');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

const menuSlice = createSlice({
    name: 'menu',
    initialState: {
        items: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchMenuItems.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchMenuItems.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchMenuItems.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(createMenuItem.fulfilled, (state, action) => {
                state.items.unshift(action.payload);
            })
            .addCase(updateMenuItem.fulfilled, (state, action) => {
                const index = state.items.findIndex(item => item._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            })
            .addCase(deleteMenuItem.fulfilled, (state, action) => {
                state.items = state.items.filter(item => item._id !== action.payload);
            })
            .addCase(toggleAvailability.fulfilled, (state, action) => {
                const index = state.items.findIndex(item => item._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            });
    },
});

export default menuSlice.reducer;
