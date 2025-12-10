import { configureStore } from "@reduxjs/toolkit";
import authReducer from './authSlice.jsx'
import sellerAuthReducer from './AuthSeller.jsx'
import cartReducer from './AuthCart.jsx'
export const Store = configureStore({
    reducer : {
        auth : authReducer,
        sellerAuth : sellerAuthReducer ,
        cart : cartReducer
    }
})