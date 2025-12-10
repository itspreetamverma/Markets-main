import React, { useEffect, useState, useRef } from 'react';
import { FiEye, FiEyeOff, FiUser, FiMail, FiShoppingBag, FiPhone, FiCreditCard, FiLock, FiCheck } from 'react-icons/fi';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  SellerRegister, 
  VerifySellerOtp,
  setSellerOtpStep, 
  clearSellerError, 
  clearSellerMessage,
  SellerLogout
} from '../../Store/AuthSeller';

const SellerSignUpPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    storeName: '',
    phone: '',
    AadharCardNumber: '',
    password: '',
    confirmPassword: '',
    agreed: false
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [redirectMessage, setRedirectMessage] = useState('');
  const redirectTimer = useRef(null);
  
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { 
    isLoading, 
    error, 
    message, 
    otpStep, 
    registrationToken, 
    token 
  } = useSelector((state) => state.sellerAuth);
  
  // Validate form
  const isFormValid = 
    formData.name.trim() !== '' &&
    formData.email.trim() !== '' && 
    formData.storeName.trim() !== '' &&
    formData.phone.trim() !== '' &&
    formData.AadharCardNumber.trim() !== '' &&
    formData.password.trim() !== '' &&
    formData.confirmPassword.trim() !== '' &&
    formData.password === formData.confirmPassword &&
    formData.agreed;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (error) {
      dispatch(clearSellerError());
    }
  };

  const handleRegistration = (e) => {
    e.preventDefault();
    
    // Format phone number if needed
    const formattedPhone = formData.phone.startsWith('+') 
      ? formData.phone 
      : `+91${formData.phone}`;
    
    dispatch(
      SellerRegister({
        name: formData.name,
        email: formData.email,
        storeName: formData.storeName,
        phone: formattedPhone,
        AadharCardNumber: formData.AadharCardNumber,
        password: formData.password,
        confirmPass: formData.confirmPassword
      })
    );
  };

  const handleOtpVerification = (e) => {
    e.preventDefault();
    
    if (!registrationToken) {
      dispatch(clearSellerMessage());
      dispatch({ type: 'sellerAuth/verifyOtpRejected', payload: 'Registration token missing. Please try registering again.' });
      return;
    }
    
    dispatch(
      VerifySellerOtp({
        otp,
        token: registrationToken.trim()
      })
    );
  };

  const handleBackToRegistration = () => {
    dispatch(setSellerOtpStep(false));
    setOtp('');
  };

  const handleGoToLogin = () => {
    if (redirectTimer.current) {
      clearTimeout(redirectTimer.current);
    }
    dispatch(SellerLogout());
    navigate('/seller/sellerlogin');
  };

  // Redirect to login page after successful registration and OTP verification
  useEffect(() => {
    if (token && otpStep === false && registrationToken === null) {
      dispatch(clearSellerMessage());
      setRedirectMessage('Registration successful! Redirecting to login page...');
      
      redirectTimer.current = setTimeout(() => {
        dispatch(SellerLogout());
        navigate('/seller/sellerlogin');
      }, 3000);

      return () => {
        if (redirectTimer.current) {
          clearTimeout(redirectTimer.current);
        }
      };
    }
  }, [token, otpStep, registrationToken, dispatch, navigate]);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (message && !redirectMessage) {
      const timer = setTimeout(() => {
        dispatch(clearSellerMessage());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message, dispatch, redirectMessage]);

  return (
    <div className="flex h-auto  font-sans overflow-hidden">
      {/* Left Section - Form */}
      <div className="w-full md:w-1/2 flex items-center py-6 justify-center bg-white px-8 relative">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#FDC700]/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#FDC700]/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="w-full max-w-md z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center bg-[#FDC700] p-3 rounded-full mb-4 shadow-lg">
              <FiShoppingBag className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">SellerHub</h1>
            <p className="text-gray-600 mt-2">Create your seller account</p>
          </div>
          
          {!otpStep ? (
            // Registration Form
            <form className="space-y-5" onSubmit={handleRegistration}>
              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all"
                    required
                  />
                </div>
                
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all"
                    required
                  />
                </div>
                
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiShoppingBag className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="storeName"
                    placeholder="Store Name"
                    value={formData.storeName}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all"
                    required
                  />
                </div>
                
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiPhone className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all"
                    required
                  />
                </div>
                
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiCreditCard className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="AadharCardNumber"
                    placeholder="Aadhar Card Number"
                    value={formData.AadharCardNumber}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all"
                    required
                  />
                </div>
                
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiLock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all"
                    required
                  />
                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                  </span>
                </div>
                
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiLock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Confirm Password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all"
                    required
                  />
                  <span
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                  </span>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    type="checkbox"
                    name="agreed"
                    checked={formData.agreed}
                    onChange={handleChange}
                    className="h-4 w-4 text-[#FDC700] focus:ring-[#FDC700] border-gray-300 rounded"
                    required
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label className="text-gray-700">
                    I agree to the{' '}
                    <a href="#" className="text-[#FDC700] hover:underline">
                      terms and conditions
                    </a>{' '}
                    and{' '}
                    <a href="#" className="text-[#FDC700] hover:underline">
                      seller policies
                    </a>
                  </label>
                </div>
              </div>
              
              <button
                type="submit"
                disabled={!isFormValid || isLoading}
                className={`w-full py-3 px-4 rounded-lg flex items-center justify-center transition-all ${
                  isFormValid && !isLoading
                    ? 'bg-[#FDC700] text-gray-900 hover:bg-[#FDC700]/90 shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Account...
                  </>
                ) : (
                  'Create Seller Account'
                )}
              </button>
              
              {formData.password !== formData.confirmPassword && (
                <p className="text-sm text-red-500 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Passwords do not match.
                </p>
              )}
              
              <div className="text-center pt-2">
                <p className="text-sm text-gray-600">
                  Already have a seller account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/seller/sellerlogin')}
                    className="text-[#FDC700] hover:underline font-medium"
                  >
                    Login
                  </button>
                </p>
              </div>
            </form>
          ) : (
            // OTP Verification Form
            <form className="space-y-6" onSubmit={handleOtpVerification}>
              <div className="text-center">
                <div className="inline-flex items-center justify-center bg-[#FDC700] p-3 rounded-full mb-4 shadow-lg">
                  <FiMail className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Verify Your Email</h2>
                <p className="text-gray-600 mt-2">
                  We've sent a 4-digit code to <span className="font-medium">{formData.email}</span>
                </p>
              </div>
              
              <div className="flex justify-center space-x-3 mb-6">
                {[0, 1, 2, 3].map((index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength={1}
                    value={otp[index] || ''}
                    onChange={(e) => {
                      const newOtp = otp.split('');
                      newOtp[index] = e.target.value;
                      setOtp(newOtp.join(''));
                      
                      // Auto-focus next input
                      if (e.target.value && index < 3) {
                        const nextInput = document.getElementById(`otp-input-${index + 1}`);
                        if (nextInput) nextInput.focus();
                      }
                    }}
                    onKeyDown={(e) => {
                      // Handle backspace to go to previous input
                      if (e.key === 'Backspace' && !otp[index] && index > 0) {
                        const prevInput = document.getElementById(`otp-input-${index - 1}`);
                        if (prevInput) prevInput.focus();
                      }
                    }}
                    id={`otp-input-${index}`}
                    className="w-14 h-14 text-center text-xl font-bold border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition-all"
                  />
                ))}
              </div>
              
              <button
                type="submit"
                disabled={otp.length !== 4 || isLoading}
                className={`w-full py-3 px-4 rounded-lg flex items-center justify-center transition-all ${
                  otp.length === 4 && !isLoading
                    ? 'bg-[#FDC700] text-gray-900 hover:bg-[#FDC700]/90 shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying...
                  </>
                ) : (
                  'Verify OTP'
                )}
              </button>
              
              <div className="text-center">
                <button
                  type="button"
                  onClick={handleBackToRegistration}
                  className="text-sm text-[#FDC700] hover:underline font-medium flex items-center justify-center"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Registration
                </button>
              </div>
            </form>
          )}
          
          {/* Status Messages */}
          {redirectMessage ? (
            <div className="mt-6 p-4 bg-[#FDC700]/20 border border-[#FDC700]/30 rounded-lg text-center animate-pulse">
              <div className="flex items-center justify-center">
                <FiCheck className="h-5 w-5 text-[#FDC700] mr-2" />
                <span className="text-[#FDC700] font-medium">{redirectMessage}</span>
              </div>
              <button 
                onClick={handleGoToLogin}
                className="mt-2 text-[#FDC700] underline text-sm"
              >
                Go to Login Now
              </button>
            </div>
          ) : (
            <>
              {message && (
                <div className="mt-6 p-4 bg-[#FDC700]/20 border border-[#FDC700]/30 rounded-lg text-center">
                  <div className="flex items-center justify-center">
                    <FiCheck className="h-5 w-5 text-[#FDC700] mr-2" />
                    <span className="text-[#FDC700] font-medium">{message}</span>
                  </div>
                </div>
              )}
              {error && (
                <div className="mt-6 p-4 bg-red-100 border border-red-200 rounded-lg text-center">
                  <div className="flex items-center justify-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span className="text-red-700 font-medium">{error}</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      
      {/* Right Section - Branding */}
      <div className="hidden md:flex w-1/2 flex-col items-center justify-center bg-gradient-to-br from-[#FDC700] via-[#FDC700]/90 to-[#FDC700]/70 text-gray-900 p-10 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10 text-center">
          <div className="bg-white p-5 rounded-full shadow-xl mb-8 inline-block">
            <img
              src="https://cdn-icons-png.flaticon.com/128/743/743007.png"
              alt="Logo"
              className="w-20 h-20"
            />
          </div>
          
          <h1 className="text-5xl font-bold mb-6">Join Our Seller Platform</h1>
          
          <p className="text-xl text-gray-800 max-w-lg mx-auto mb-10">
            Create your seller account and start reaching millions of customers. 
            Manage your store, track orders, and grow your business with our powerful tools.
          </p>
          
          <div className="grid grid-cols-3 gap-8 max-w-md mx-auto">
            <div className="bg-white/30 backdrop-blur-sm p-6 rounded-xl shadow-lg">
              <div className="text-3xl font-bold text-[#FDC700] mb-2">10K+</div>
              <div className="text-sm text-gray-800">Active Sellers</div>
            </div>
            <div className="bg-white/30 backdrop-blur-sm p-6 rounded-xl shadow-lg">
              <div className="text-3xl font-bold text-[#FDC700] mb-2">1M+</div>
              <div className="text-sm text-gray-800">Products Listed</div>
            </div>
            <div className="bg-white/30 backdrop-blur-sm p-6 rounded-xl shadow-lg">
              <div className="text-3xl font-bold text-[#FDC700] mb-2">24/7</div>
              <div className="text-sm text-gray-800">Support</div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default SellerSignUpPage;