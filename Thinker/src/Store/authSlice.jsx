import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
const API_BASE_URL =  import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";


//Async Thunk [ This function is for sending data to this api 'http://localhost:3000/ecomerce.com/v1/user/register']
export const userRegister = createAsyncThunk(
  'auth/userRegister',
  async (userData, { rejectWithValue }) => {
    console.log("user data => ", userData);
    try {
      const response = await axios.post(`${API_BASE_URL}/ecomerce.com/v1/user/register`, userData, {
        withCredentials: true  // include if you use cookies
      });
      console.log("response data", response.data);
      return response.data;
    } catch (error) {
      console.log("Axios error:", error);
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const verifyOtp = createAsyncThunk(
    'auth/verifyOtp',
    async ({ otp, token }, { rejectWithValue }) => {
        try {
            const cleanToken = token.trim()
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/user/register-otp`,
                { otp: parseInt(otp) },
                {
                    headers: {
                        Authorization: `Bearer ${cleanToken}`,
                    }
                }
            )            
            return response.data            
        } catch (error) {
            return rejectWithValue(error.response.data.message)
        }
    }
)

export const userLogin = createAsyncThunk(
    'auth/userLogin',
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/ecomerce.com/v1/user/login`, credentials)
            return response.data
        } catch (error) {
            return rejectWithValue(error.response.data.message)
        }
    }
)

export const userLogout = createAsyncThunk(
    'auth/userLogout',
    async(_,{rejectWithValue}) => {
        try {
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/user/logout`,
                {},
                { withCredentials: true}  
            )
             return response.data
        } catch (error) {
            return rejectWithValue(error.response.data.message)
        }
    }
)

export const forgotPassword = createAsyncThunk(
    'auth/forgotPassword',
    async (email, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/user/forget-pass`,
                { email }
            )
            return response.data
        } catch (error) {
            return rejectWithValue(error.response.data.message)
        }
    }
)

export const verifyForgotOtp = createAsyncThunk(
    'auth/verifyForgotOtp',
    async ({ otp, token }, { rejectWithValue }) => {
        try {
            const cleanToken = token.trim()
            const response = await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/user/verify-otp`,
                { otp: parseInt(otp) },
                {
                    headers: {
                        Authorization: `Bearer ${cleanToken}`
                    }
                }
            )
            return response.data
        } catch (error) {
            return rejectWithValue(error.response.data.message)
        }
    }
)

export const resetPassword = createAsyncThunk(
    'auth/resetPassword',
    async ({ newPassword, confirmNewPassword, token }, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/ecomerce.com/v1/user/new-password`,
                { newPassword, confirmNewPassword },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            return response.data
        } catch (error) {
            return rejectWithValue(error.response.data.message)
        }
    }
)


// Initial State 

const initialState = {
    user: null,
    token: localStorage.getItem('token') || null,
    isLoading: false,
    error: null,
    message: null,
    registrationToken: null,
    forgotPasswordToken: null,
    otpStep: false,
    forgotPasswordStep: 0
}

// Slice 
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null
        },
        clearMessage: (state) => {
            state.message = null
        },
        logout: (state) => {
            state.user = null
            state.token = null
            localStorage.removeItem('token')
        },
        setRegistrationToken: (state, action) => {
            state.registrationToken = action.payload
        },
        setForgotPasswordToken: (state, action) => {
            state.forgotPasswordToken = action.payload
        },
        setOtpStep: (state, action) => {
            state.otpStep = action.payload
        },
        setForgotPasswordStep: (state, action) => {
            state.forgotPasswordStep = action.payload
        }
    },
    extraReducers: (builder) => {
        // Register
        builder.addCase(userRegister.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        })
        builder.addCase(userRegister.fulfilled, (state, action) => {
            state.isLoading = false;
            state.message = action.payload.message;
            state.registrationToken = action.payload.token;
            state.otpStep = true;
        })
        builder.addCase(userRegister.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.payload
        })

        //Verify OTP (Registration)
        builder.addCase(verifyOtp.pending, (state, action) => {
            state.isLoading = true
            state.error = null
        })
        builder.addCase(verifyOtp.fulfilled, (state, action) => {
            state.isLoading = false
            state.message = action.payload.message
            state.token = action.payload.token
            state.otpStep = false
            state.registrationToken = null
            localStorage.setItem('token', action.payload.token)
        })
        builder.addCase(verifyOtp.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.payload
        })

        //Login
        builder.addCase(userLogin.pending, (state) => {
            state.isLoading = true
            state.error = null
        })
        builder.addCase(userLogin.fulfilled, (state, action) => {
            state.isLoading = false
            state.message = action.payload.message
            state.token = action.payload.token
            state.user = action.payload.user
            localStorage.setItem('token', action.payload.token)
        })
        builder.addCase(userLogin.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.payload
        })

        // Logout 

        builder.addCase(userLogout.pending, (state) => {
            state.isLoading = true
        })

        builder.addCase(userLogout.fulfilled,(state,action) => {
            state.isLoading = false
            state.user = null
            state.token = null
            localStorage.removeItem("token")
            state.message = action.payload.message
        })

        builder.addCase(userLogout.rejected,(state,action) => {
            state.isLoading = false
            state.error = action.payload
        })

        // ForgotPassword 
        builder.addCase(forgotPassword.pending, (state) => {
            state.isLoading = true
            state.error = null
        })
        builder.addCase(forgotPassword.fulfilled, (state, action) => {
            state.isLoading = false
            state.message = action.payload.message
            state.forgotPasswordToken = action.payload.token
            state.forgotPasswordStep = 1
        })
        builder.addCase(forgotPassword.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.payload
        })

        // verify Forgot OTP
        builder.addCase(verifyForgotOtp.pending, (state) => {
            state.isLoading = true
            state.error = null
        })

        builder.addCase(verifyForgotOtp.fulfilled, (state, action) => {
            state.isLoading = false
            state.message = action.payload.message
            state.forgotPasswordToken = action.payload.token
            state.forgotPasswordStep = 2
        })

        builder.addCase(verifyForgotOtp.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.payload
        })

        // Reset Password
        builder.addCase(resetPassword.pending, (state) => {
            state.isLoading = true
            state.error = null
        })
        builder.addCase(resetPassword.fulfilled, (state, action) => {
            state.isLoading = false
            state.message = action.payload.message
            state.forgotPasswordToken = null
            state.forgotPasswordStep = 0
        })
        builder.addCase(resetPassword.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.payload
        })

    }
})


export const { clearError, clearMessage, logout, setRegistrationToken, setForgotPasswordToken, setOtpStep, setForgotPasswordStep } = authSlice.actions
export default authSlice.reducer