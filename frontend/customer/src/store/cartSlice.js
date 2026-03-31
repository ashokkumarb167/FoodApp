import { createSlice } from '@reduxjs/toolkit';

// Load cart from localStorage
const loadCartFromStorage = () => {
    try {
        const cart = localStorage.getItem('cart');
        return cart ? JSON.parse(cart) : [];
    } catch (error) {
        return [];
    }
};

// Save cart to localStorage
const saveCartToStorage = (cart) => {
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
        console.error('Failed to save cart:', error);
    }
};

// Calculate cart total
const calculateTotal = (items) => {
    return items.reduce((total, item) => total + item.itemTotal, 0);
};

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        items: loadCartFromStorage(),
        total: calculateTotal(loadCartFromStorage()),
        restaurant: null, // Track which restaurant items are from
    },
    reducers: {
        addToCart: (state, action) => {
            const { menuItem, quantity, selectedVariation, selectedAddons, restaurant } = action.payload;

            // Check if cart has items from a different restaurant
            if (state.restaurant && restaurant && state.restaurant._id !== restaurant._id) {
                // Clear cart if switching restaurants
                state.items = [];
                state.total = 0;
            }

            // Set restaurant if not set
            if (restaurant) {
                state.restaurant = restaurant;
            }

            // Calculate item total
            let itemTotal = menuItem.basePrice * quantity;
            if (selectedVariation) {
                itemTotal = selectedVariation.price * quantity;
            }
            if (selectedAddons && selectedAddons.length > 0) {
                const addonsTotal = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
                itemTotal += addonsTotal * quantity;
            }

            const cartItem = {
                menuItem: {
                    _id: menuItem._id,
                    name: menuItem.name,
                    basePrice: menuItem.basePrice,
                    images: menuItem.images,
                    category: menuItem.category,
                    restaurant: menuItem.restaurant,
                },
                quantity,
                selectedVariation,
                selectedAddons: selectedAddons || [],
                itemTotal,
            };

            state.items.push(cartItem);
            state.total = calculateTotal(state.items);
            saveCartToStorage(state.items);
        },
        updateQuantity: (state, action) => {
            const { index, quantity } = action.payload;
            if (state.items[index]) {
                const item = state.items[index];
                const basePrice = item.selectedVariation ? item.selectedVariation.price : item.menuItem.basePrice;
                const addonsTotal = item.selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
                item.quantity = quantity;
                item.itemTotal = (basePrice + addonsTotal) * quantity;
                state.total = calculateTotal(state.items);
                saveCartToStorage(state.items);
            }
        },
        removeFromCart: (state, action) => {
            state.items.splice(action.payload, 1);
            state.total = calculateTotal(state.items);
            saveCartToStorage(state.items);
        },
        clearCart: (state) => {
            state.items = [];
            state.total = 0;
            state.restaurant = null;
            localStorage.removeItem('cart');
        },
    },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
