import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
import toast from 'react-hot-toast';

// Async thunks
export const fetchMenuItems = createAsyncThunk(
    'menu/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/menu');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch menu items');
        }
    }
);

export const createMenuItem = createAsyncThunk(
    'menu/create',
    async (itemData, { rejectWithValue }) => {
        try {
            const response = await api.post('/menu', itemData);
            toast.success('Menu item created successfully');
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create menu item');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

export const updateMenuItem = createAsyncThunk(
    'menu/update',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/menu/${id}`, data);
            toast.success('Menu item updated successfully');
            return response.data;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update menu item');
            return rejectWithValue(error.response?.data?.message);
        }
    }
);

export const deleteMenuItem = createAsyncThunk(
    'menu/delete',
    async (id, { rejectWithValue }) => {
        try {
            await api.delete(`/menu/${id}`);
            toast.success('Menu item deleted successfully');
            return id;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete menu item');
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
            toast.error(error.response?.data?.message || 'Failed to toggle availability');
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
        selectedCategory: null,
    },
    reducers: {
        setSelectedCategory: (state, action) => {
            state.selectedCategory = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch menu items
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
            // Create menu item
            .addCase(createMenuItem.fulfilled, (state, action) => {
                state.items.push(action.payload);
            })
            // Update menu item
            .addCase(updateMenuItem.fulfilled, (state, action) => {
                const index = state.items.findIndex(item => item._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            })
            // Delete menu item
            .addCase(deleteMenuItem.fulfilled, (state, action) => {
                state.items = state.items.filter(item => item._id !== action.payload);
            })
            // Toggle availability
            .addCase(toggleAvailability.fulfilled, (state, action) => {
                const index = state.items.findIndex(item => item._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            });
    },
});

export const { setSelectedCategory } = menuSlice.actions;
export default menuSlice.reducer;
