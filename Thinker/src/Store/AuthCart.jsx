// src/store/cartSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";


const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000/";

// Async Thunk for adding item to cart
export const addToCart = createAsyncThunk(
    'cart/addToCart',
    async ({ productId, quantity = 1 }, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            if (!token) {
                return rejectWithValue('Authentication required');
            }
            
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/cart/add/${productId}`,
                { item: quantity },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to add item to cart');
        }
    }
);

// Async Thunk for fetching cart items
export const fetchCart = createAsyncThunk(
    'cart/fetchCart',
    async (_, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            
            if (!token) {
                return rejectWithValue('Authentication required');
            }
            
            const response = await axios.get(
                `${API_BASE_URL}/ecomerce.com/v1/cart/view-cart`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch cart');
        }
    }
);

// Async Thunk for updating cart item quantity
export const updateCartItem = createAsyncThunk(
    'cart/updateCartItem',
    async ({ productId, quantity }, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            
            if (!token) {
                return rejectWithValue('Authentication required');
            }
            
            const response = await axios.put(
                `${API_BASE_URL}/ecomerce.com/v1/cart/update/${productId}`,
                { quantity },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update cart item');
        }
    }
);

// Async Thunk for reducing item quantity
export const reduceCartItem = createAsyncThunk(
    'cart/reduceCartItem',
    async (productId, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            
            if (!token) {
                return rejectWithValue('Authentication required');
            }
            
            const response = await axios.put(
                `${API_BASE_URL}/ecomerce.com/v1/cart/reduce/${productId}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to reduce cart item');
        }
    }
);

// Async Thunk for removing item from cart
export const removeFromCart = createAsyncThunk(
    'cart/removeFromCart',
    async (productId, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            
            if (!token) {
                return rejectWithValue('Authentication required');
            }
            
            const response = await axios.delete(
                `${API_BASE_URL}/ecomerce.com/v1/cart/remove/${productId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            
            return { productId, ...response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to remove item from cart');
        }
    }
);

// Async Thunk for clearing cart
export const clearCart = createAsyncThunk(
    'cart/clearCart',
    async (_, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            
            if (!token) {
                return rejectWithValue('Authentication required');
            }
            
            const response = await axios.delete(
                `${API_BASE_URL}/ecomerce.com/v1/cart/clear-cart`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to clear cart');
        }
    }
);

export const fetchWishList = createAsyncThunk(
    'wishlist/fetchWishlist',
    async (_, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            if (!token) return rejectWithValue('Authentication required');

            const response = await axios.get(`${API_BASE_URL}/ecomerce.com/v1/wishlist/view-wishlist`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data;

        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch wishlist');
        }
    }
);

export const addToWishlist = createAsyncThunk(
    'wishlist/addToWishlist',
    async (productId, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            if (!token) {
                return rejectWithValue('Authentication required');
            }
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/wishlist/add-to-wishlist/${productId}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return { productId, ...response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to add to wishlist');
        }
    }
);

export const removeFromWishlist = createAsyncThunk(
    'wishlist/removeFromWishlist',
    async (productId, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            if (!token) {
                return rejectWithValue('Authentication Required');
            }
            const response = await axios.delete(
                `${API_BASE_URL}/ecomerce.com/v1/wishlist/remove-from-wishlist/${productId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return { productId, ...response.data };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to remove from wishlist');
        }
    }
);

export const clearWishlist = createAsyncThunk(
    'wishlist/clearWishlist',
    async (_, { rejectWithValue, getState }) => {
        try {
            const { auth } = getState();
            const token = auth.token;
            if (!token) {
                return rejectWithValue('Authentication required');
            }
            const response = await axios.delete(
                `${API_BASE_URL}/ecomerce.com/v1/wishlist/remove-all-wishlist`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to clear wishlist');
        }
    }
);


// Initial State
const initialState = {
    cartItems: [],
    isLoading: false,
    error: null,
    message: null,
    cartCount: 0,
    cartTotal: 0,
    wishlist:[],
    wishlistLoading : false,
    wishlistError : null,
    wishlistMessage : null
};

// Slice
const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        clearCartError: (state) => {
            state.error = null;
        },
        clearCartMessage: (state) => {
            state.message = null;
        },
        calculateCartTotals: (state) => {
            state.cartCount = state.cartItems.reduce((total, item) => total + item.quantity, 0);
            state.cartTotal = state.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        },
        resetCart: (state) => {
            state.cartItems = [];
            state.cartCount = 0;
            state.cartTotal = 0;
        }
    },
    extraReducers: (builder) => {
        // Add to Cart
        builder.addCase(addToCart.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(addToCart.fulfilled, (state, action) => {
            state.isLoading = false;
            state.message = action.payload.message;
            if (action.payload.cart) {
                state.cartItems = action.payload.cart;
            }
            state.cartCount = state.cartItems.reduce((total, item) => total + item.quantity, 0);
            state.cartTotal = state.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        });
        builder.addCase(addToCart.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });

        // Fetch Cart
        builder.addCase(fetchCart.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(fetchCart.fulfilled, (state, action) => {
            state.isLoading = false;
            state.cartItems = action.payload.cart || [];
            state.cartCount = state.cartItems.reduce((total, item) => total + item.quantity, 0);
            state.cartTotal = state.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        });
        builder.addCase(fetchCart.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
            if (action.payload === 'Authentication required') {
                state.cartItems = [];
                state.cartCount = 0;
                state.cartTotal = 0;
            }
        });

        // Update Cart Item
        builder.addCase(updateCartItem.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(updateCartItem.fulfilled, (state, action) => {
            state.isLoading = false;
            state.message = action.payload.message;
            if (action.payload.cart) {
                state.cartItems = action.payload.cart;
            }
            state.cartCount = state.cartItems.reduce((total, item) => total + item.quantity, 0);
            state.cartTotal = state.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        });
        builder.addCase(updateCartItem.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });

        // Reduce Cart Item
        builder.addCase(reduceCartItem.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(reduceCartItem.fulfilled, (state, action) => {
            state.isLoading = false;
            state.message = action.payload.message;
            if (action.payload.cart) {
                state.cartItems = action.payload.cart;
            }
            state.cartCount = state.cartItems.reduce((total, item) => total + item.quantity, 0);
            state.cartTotal = state.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        });
        builder.addCase(reduceCartItem.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });

        // Remove from Cart
        builder.addCase(removeFromCart.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(removeFromCart.fulfilled, (state, action) => {
            state.isLoading = false;
            state.message = action.payload.message;
            if (action.payload.cart) {
                state.cartItems = action.payload.cart;
            } else {
                state.cartItems = state.cartItems.filter(item => 
                    (item.product.ref_Id || item.product._id) !== action.payload.productId
                );
            }
            state.cartCount = state.cartItems.reduce((total, item) => total + item.quantity, 0);
            state.cartTotal = state.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
        });
        builder.addCase(removeFromCart.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });

        // Clear Cart
        builder.addCase(clearCart.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(clearCart.fulfilled, (state, action) => {
            state.isLoading = false;
            state.message = action.payload.message;
            state.cartItems = [];
            state.cartCount = 0;
            state.cartTotal = 0;
        });
        builder.addCase(clearCart.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });

// Wishlist
// Fetch Wishlist
builder.addCase(fetchWishList.pending, (state) => {
    state.wishlistLoading = true;
    state.wishlistError = null;
});
builder.addCase(fetchWishList.fulfilled, (state, action) => {
    state.wishlistLoading = false;
    state.wishlist = action.payload.wishList || [];
});
builder.addCase(fetchWishList.rejected, (state, action) => {
    state.wishlistLoading = false;
    state.wishlistError = action.payload;
});

// Add to Wishlist
builder.addCase(addToWishlist.pending, (state) => {
    state.wishlistLoading = true;
    state.wishlistError = null;
});
builder.addCase(addToWishlist.fulfilled, (state, action) => {
    const id = action.payload.productId;
    if (!state.wishlist.includes(id)) {
      state.wishlist.push(id);   // ✅ push new ID
    }
  })
builder.addCase(addToWishlist.rejected, (state, action) => {
    state.wishlistLoading = false;
    state.wishlistError = action.payload;
});

// Remove from Wishlist
builder.addCase(removeFromWishlist.pending, (state) => {
    state.wishlistLoading = true;
    state.wishlistError = null;
});
builder.addCase(removeFromWishlist.fulfilled, (state, action) => {
    const id = action.payload.productId;
    state.wishlist = state.wishlist.filter(item => item !== id); // ✅ remove ID
  });

builder.addCase(removeFromWishlist.rejected, (state, action) => {
    state.wishlistLoading = false;
    state.wishlistError = action.payload;
});

// Clear Wishlist
builder.addCase(clearWishlist.pending, (state) => {
    state.wishlistLoading = true;
    state.wishlistError = null;
});
builder.addCase(clearWishlist.fulfilled, (state, action) => {
    state.wishlistLoading = false;
    state.wishlist = [];
});
builder.addCase(clearWishlist.rejected, (state, action) => {
    state.wishlistLoading = false;
    state.wishlistError = action.payload;
});

       
    }
});

export const { clearCartError, clearCartMessage, calculateCartTotals, resetCart, } = cartSlice.actions;
export default cartSlice.reducer;