import React, { useState, useEffect } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  sellerLogin, 
  SellerForgotPassword, 
  verifySellerForgotOtp, 
  sellerResetPassword,
  clearSellerError, 
  clearSellerMessage,
  SellerLogout
} from '../../Store/AuthSeller';

const SellerLoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''  
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [forgotPasswordStep, setForgotPasswordStep] = useState(0);
  
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { 
    isLoading, 
    error, 
    message, 
    token, 
    forgotPasswordToken, 
    forgotPasswordStep: reduxForgotStep 
  } = useSelector((state) => state.sellerAuth);
  
  // Validate login form
  const isLoginFormValid = 
    formData.email.trim() !== '' && 
    formData.password.trim() !== '';
  
  // Validate forgot password forms
  const isEmailValid = forgotEmail.trim() !== '';
  const isOtpValid = otp.length === 6;
  const isPasswordValid = 
    newPassword.trim() !== '' && 
    confirmPass.trim() !== '' && 
    newPassword === confirmPass;

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (error) {
      dispatch(clearSellerError());
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    
    const loginData = {
      ...formData
    };
    
    dispatch(sellerLogin(loginData));
  };

  const handleForgotPasswordSubmit = (e) => {
    e.preventDefault();
    dispatch(SellerForgotPassword(forgotEmail));
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    dispatch(verifySellerForgotOtp({ otp, token: forgotPasswordToken }));
  };

  const handleResetPasswordSubmit = (e) => {
    e.preventDefault();
    dispatch(sellerResetPassword({ 
      newPassword, 
      confirmPass,
      token: forgotPasswordToken 
    }));
  };

  const handleBackToLogin = () => {
    setForgotPasswordStep(0);
    setForgotEmail('');
    setOtp('');
    setNewPassword('');
    setConfirmPass('');
    dispatch(clearSellerError());
    dispatch(clearSellerMessage());
  };

  const handleBackToEmail = () => {
    setForgotPasswordStep(1);
    setOtp('');
  };

  const handleBackToOtp = () => {
    setForgotPasswordStep(2);
    setNewPassword('');
    setConfirmPass('');
  };

  const handleGoToSignup = () => {
    navigate('/seller/sellersignup');
  };

  // Redirect to dashboard after successful login
  useEffect(() => {
    if (token) {
      navigate('/seller');
    }
  }, [token, navigate]);

  // Update local forgot password step when Redux state changes
  useEffect(() => {
    setForgotPasswordStep(reduxForgotStep);
  }, [reduxForgotStep]);

  // Handle forgot password flow manually - move to OTP form after email submission
  useEffect(() => {
    if (message && message.includes('OTP sent') && forgotPasswordStep === 1) {
      setForgotPasswordStep(2);
    }
  }, [message, forgotPasswordStep]);

  // Handle OTP verification success - move to reset password form
  useEffect(() => {
    if (message && (message.includes('OTP verified') || message.includes('verified successfully')) && forgotPasswordStep === 2) {
      setForgotPasswordStep(3);
    }
  }, [message, forgotPasswordStep]);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        dispatch(clearSellerMessage());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message, dispatch]);

  return (
    <div className="flex h-screen font-sans">
      {/* Left Section - Form */}
      <div className="w-full md:w-1/2 grid items-center justify-center bg-white px-8">
        {forgotPasswordStep === 0 ? (
          // Login Form
          <form className="w-full max-w-md space-y-6" onSubmit={handleLoginSubmit}>
            <h2 className="text-3xl font-bold text-gray-800 text-center">Seller Login</h2>
            
            <div className="space-y-4">
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleLoginChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
                required
              />
              
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleLoginChange}
                  className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
                  required
                />
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 cursor-pointer right-3 transform -translate-y-1/2 cursor-pointer text-gray-500"
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </span>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={!isLoginFormValid || isLoading}
              className={`w-full py-3 rounded-lg transition-all ${
                isLoginFormValid && !isLoading
                  ? 'bg-[#FDC700] text-gray-900 hover:bg-[#FDC700]/90'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
            
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setForgotPasswordStep(1)}
                className="text-sm text-[#FDC700] cursor-pointer hover:underline font-medium"
              >
                Forgot Password?
              </button>
              
              <button
                type="button"
                onClick={handleGoToSignup}
                className="text-sm cursor-pointer text-[#FDC700] hover:underline font-medium"
              >
                Create Account
              </button>
            </div>
          </form>
        ) : forgotPasswordStep === 1 ? (
          // Forgot Password - Email Form
          <form className="w-full max-w-md space-y-6" onSubmit={handleForgotPasswordSubmit}>
            <h2 className="text-3xl font-bold text-gray-800 text-center">Reset Password</h2>
            <p className="text-gray-600 text-center">
              Enter your email to receive a password reset OTP
            </p>
            
            <div className="space-y-4">
              <input
                type="email"
                name="forgotEmail"
                placeholder="Email Address"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
                required
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={handleBackToLogin}
                className="flex-1 py-3 cursor-pointer bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={!isEmailValid || isLoading}
                className={`flex-1 py-3 rounded-lg transition-all ${
                  isEmailValid && !isLoading
                    ? 'bg-[#FDC700] text-gray-900 hover:bg-[#FDC700]/90'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? 'Sending...' : 'Send OTP'}
              </button>
            </div>
          </form>
        ) : forgotPasswordStep === 2 ? (
          // Forgot Password - OTP Form
          <form className="w-full max-w-md space-y-6" onSubmit={handleOtpSubmit}>
            <h2 className="text-3xl font-bold text-gray-800 text-center">Verify OTP</h2>
            <p className="text-gray-600 text-center">
              We've sent a 6-digit code to {forgotEmail}
            </p>
            
            <div className="flex justify-center space-x-2 mb-4">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <input
                  key={index}
                  type="text"
                  maxLength={1}
                  value={otp[index] || ''}
                  onChange={(e) => {
                    const newOtp = otp.split('');
                    newOtp[index] = e.target.value;
                    setOtp(newOtp.join(''));
                  }}
                  className="w-12 h-12 text-center text-xl border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
                />
              ))}
            </div>
            
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={handleBackToEmail}
                className="flex-1 py-3 bg-gray-100 cursor-pointer text-gray-800 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={!isOtpValid || isLoading}
                className={`flex-1 py-3 rounded-lg cursor-pointer transition-all ${
                  isOtpValid && !isLoading
                    ? 'bg-[#FDC700] text-gray-900 hover:bg-[#FDC700]/90'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </div>
          </form>
        ) : (
          // Forgot Password - Reset Password Form
          <form className="w-full max-w-md space-y-6" onSubmit={handleResetPasswordSubmit}>
            <h2 className="text-3xl font-bold text-gray-800 text-center">Create New Password</h2>
            <p className="text-gray-600 text-center">
              Enter your new password below
            </p>
            
            <div className="space-y-4">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="newPassword"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
                  required
                />
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-3 transform cursor-pointer -translate-y-1/2 cursor-pointer text-gray-500"
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </span>
              </div>
              
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPass"
                  placeholder="Confirm Password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
                  required
                />
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-3 cursor-pointer transform -translate-y-1/2 cursor-pointer text-gray-500"
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </span>
              </div>
            </div>
            
            {newPassword !== confirmPass && (
              <p className="text-sm text-red-500">Passwords do not match.</p>
            )}
            
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={handleBackToOtp}
                className="flex-1 py-3 bg-gray-100 cursor-pointer text-gray-800 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={!isPasswordValid || isLoading}
                className={`flex-1 py-3 rounded-lg cursor-pointer transition-all ${
                  isPasswordValid && !isLoading
                    ? 'bg-[#FDC700] text-gray-900 hover:bg-[#FDC700]/90'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>
        )}
        
        {/* Status Messages */}
        {message && (
          <div className="mt-4 p-3 bg-[#FDC700]/20 text-[#FDC700] rounded-lg text-center">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
            {error}
          </div>
        )}
      </div>
      
      {/* Right Section - Branding */}
      <div className="hidden md:flex w-1/2 flex-col items-center justify-center bg-gradient-to-br from-[#FDC700] via-[#FDC700]/80 to-[#FDC700]/50 text-gray-900 p-10 relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-white/10 rounded-full blur-3xl z-0"></div>
        
       <div className="bg-white p-5 rounded-full shadow-xl mb-8 inline-block">
            <img
              src="https://cdn-icons-png.flaticon.com/128/743/743007.png"
              alt="Logo"
              className="w-20 h-20"
            />
          </div>
        
        <h1 className="text-4xl font-bold text-center z-10">Welcome Back, Seller!</h1>
        
        <p className="mt-4 text-gray-800 text-md text-center max-w-sm z-10">
          Login to your seller account to manage your store, track orders, and grow your business with our powerful tools.
        </p>
        
        <div className="mt-8 grid grid-cols-3 gap-4 z-10">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-700">10K+</div>
            <div className="text-sm text-gray-800">Active Sellers</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-700">1M+</div>
            <div className="text-sm text-gray-800">Products Listed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-700">24/7</div>
            <div className="text-sm text-gray-800">Support</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerLoginPage;