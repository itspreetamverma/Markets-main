import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
const API_BASE_URL =  import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";


export const SellerRegister = createAsyncThunk(
    'seller-auth/Seller-Register',
    async (sellerData, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/ecomerce.com/v1/seller/create-seller-account`, sellerData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Registration failed');
        }
    }
);

export const VerifySellerOtp = createAsyncThunk(
    'seller-auth/Seller-Register-verify',
    async ({ otp, token }, { rejectWithValue }) => {
        try {
            const cleanToken = token.trim();
            const otpNumber = parseInt(otp);
            if (isNaN(otpNumber)) {
                return rejectWithValue('Invalid OTP format');
            }
            
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/seller/verify-register-otp-seller`,
                { otp: otpNumber },
                {
                    headers: {
                        Authorization: `Bearer ${cleanToken}`,
                    }
                }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'OTP verification failed');
        }
    }
);

export const sellerLogin = createAsyncThunk(
    'seller-auth/Seller-Login',
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/ecomerce.com/v1/seller/login-seller`, credentials);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Login failed');
        }
    }
);

export const SellerForgotPassword = createAsyncThunk(
    'seller-auth/Seller-ForgotPassword',
    async (email, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/seller/forget-pass-seller`,
                { email }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to send reset email');
        }
    }
);

export const verifySellerForgotOtp = createAsyncThunk(
    'seller-auth/verifySellerForgotOtp',
    async ({ otp, token }, { rejectWithValue }) => {
        try {
            const cleanToken = token.trim();
            const otpNumber = parseInt(otp);
            if (isNaN(otpNumber)) {
                return rejectWithValue('Invalid OTP format');
            }
            
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/seller/verify-otp-password-seller`,
                { otp: otpNumber },
                {
                    headers: {
                        Authorization: `Bearer ${cleanToken}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'OTP verification failed');
        }
    }
);

export const sellerResetPassword = createAsyncThunk(
    'seller-auth/sellerResetPassword',
    async ({ newPassword, confirmPass, token }, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/seller/new-password-seller`,
                { newPassword, confirmPass },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Password reset failed');
        }
    }
);

const initialState = {
    seller: null,
    token: localStorage.getItem('sellerToken') || null,
    isLoading: false,
    error: null,
    message: null,
    registrationToken: null,
    forgotPasswordToken: null,
    otpStep: false,
    forgotPasswordStep: 0
};

const sellerAuthSlice = createSlice({
    name: 'sellerAuth',
    initialState,
    reducers: {
        clearSellerError: (state) => {
            state.error = null;
        },
        clearSellerMessage: (state) => {
            state.message = null;
        },
        SellerLogout: (state) => {
            state.seller = null;
            state.token = null;
            localStorage.removeItem('sellerToken');
        },
        setSellerRegistrationToken: (state, action) => {
            state.registrationToken = action.payload;
        },
        setSellerForgotPasswordToken: (state, action) => {
            state.forgotPasswordToken = action.payload;
        },
        setSellerOtpStep: (state, action) => {
            state.otpStep = action.payload;
        },
        setSellerForgotPasswordStep: (state, action) => {
            state.forgotPasswordStep = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            // Seller Registration
            .addCase(SellerRegister.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(SellerRegister.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.registrationToken = action.payload.token || action.payload.Token;
                state.otpStep = true;
            })
            .addCase(SellerRegister.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            
            // Verify Seller OTP
            .addCase(VerifySellerOtp.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(VerifySellerOtp.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                const token = action.payload.token || action.payload.Token;
                state.token = token;
                state.seller = action.payload.seller; // Added seller data
                state.otpStep = false;
                state.registrationToken = null;
                
                if (token) {
                    localStorage.setItem('sellerToken', token);
                }
            })
            .addCase(VerifySellerOtp.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            
            // Seller Login
            .addCase(sellerLogin.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(sellerLogin.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                const token = action.payload.token || action.payload.Token;
                state.token = token;
                state.seller = action.payload.seller;
                
                if (token) {
                    localStorage.setItem('sellerToken', token);
                }
            })
            .addCase(sellerLogin.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            
            // Forgot Password
            .addCase(SellerForgotPassword.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(SellerForgotPassword.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.forgotPasswordToken = action.payload.token || action.payload.Token;
                state.forgotPasswordStep = 1;
            })
            .addCase(SellerForgotPassword.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            
            // Verify Forgot Password OTP
            .addCase(verifySellerForgotOtp.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(verifySellerForgotOtp.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.forgotPasswordToken = action.payload.token || action.payload.Token;
                state.forgotPasswordStep = 2;
            })
            .addCase(verifySellerForgotOtp.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            
            // Reset Password
            .addCase(sellerResetPassword.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(sellerResetPassword.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.forgotPasswordToken = null;
                state.forgotPasswordStep = 0;
            })
            .addCase(sellerResetPassword.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            });
    }
});

export const { 
    clearSellerError, 
    clearSellerMessage, 
    SellerLogout, 
    setSellerRegistrationToken,
    setSellerForgotPasswordToken, 
    setSellerOtpStep, 
    setSellerForgotPasswordStep 
} = sellerAuthSlice.actions;

export default sellerAuthSlice.reducer;