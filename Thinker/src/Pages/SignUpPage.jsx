import React, { useEffect, useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setOtpStep, userRegister, verifyOtp } from '../Store/authSlice';

const SignUpPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreed: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [touched, setTouched] = useState({
    confirmPassword: false,
    password: false,
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isLoading, error, message, otpStep, registrationToken, token } =
    useSelector((state) => state.auth);

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  // Phone validation regex (basic)
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;

  const isFormValid =
    formData.name.trim() !== '' &&
    emailRegex.test(formData.email.trim()) &&
    phoneRegex.test(formData.phone.trim()) &&
    formData.password.trim() !== '' &&
    formData.confirmPassword.trim() !== '' &&
    formData.password === formData.confirmPassword &&
    formData.agreed;

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Handle field blur
  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  // Registration Form Submit
  const handleRegistration = (e) => {
    e.preventDefault();
    dispatch(
      userRegister({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        confirmPass: formData.confirmPassword,
      })
    );
  };

  // OTP Verification
  const handleOtpVerification = (e) => {
    e.preventDefault();
    dispatch(
      verifyOtp({
        otp: otp.trim(),
        token: registrationToken,
      })
    );
  };

  // Go back to registration form
  const handleBackToRegistration = () => {
    dispatch(setOtpStep(false));
    setOtp('');
  };

  // Redirect after complete signup
  useEffect(() => {
    if (token) {
      navigate('/');
    }
  }, [token, navigate]);

  // Handle OTP input changes (numbers only)
  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setOtp(value);
  };

  return (
    <div className="flex h-screen font-sans">
      {/* Left Section */}
      <div className="w-full md:w-1/2 grid items-center justify-center bg-white px-8">
        {!otpStep ? (
          // Registration Form
          <form className="w-full max-w-md space-y-6" onSubmit={handleRegistration}>
            <h2 className="text-3xl font-bold text-gray-800 text-center">
              Create an Account
            </h2>

            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#FDC700]"
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded focus:ring-2 focus:ring-[#FDC700] ${
                formData.email && !emailRegex.test(formData.email) 
                  ? 'border-red-500' 
                  : 'border-gray-300'
              }`}
              required
            />
            {formData.email && !emailRegex.test(formData.email) && (
              <p className="text-sm text-red-500">Please enter a valid email address</p>
            )}

            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded focus:ring-2 focus:ring-[#FDC700] ${
                formData.phone && !phoneRegex.test(formData.phone) 
                  ? 'border-red-500' 
                  : 'border-gray-300'
              }`}
              required
            />
            {formData.phone && !phoneRegex.test(formData.phone) && (
              <p className="text-sm text-red-500">Please enter a valid phone number</p>
            )}

            {/* Password */}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                onBlur={() => handleBlur('password')}
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded focus:ring-2 focus:ring-[#FDC700]"
                required
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-gray-500"
              >
                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </span>
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                onBlur={() => handleBlur('confirmPassword')}
                className={`w-full px-4 py-2 pr-10 border rounded focus:ring-2 focus:ring-[#FDC700] ${
                  touched.confirmPassword && formData.password !== formData.confirmPassword
                    ? 'border-red-500'
                    : 'border-gray-300'
                }`}
                required
              />
              <span
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-gray-500"
              >
                {showConfirmPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </span>
            </div>
            {touched.confirmPassword && formData.password !== formData.confirmPassword && (
              <p className="text-sm text-red-500">Passwords do not match.</p>
            )}

            <div className="flex items-start">
              <input
                type="checkbox"
                name="agreed"
                id="agreed"
                checked={formData.agreed}
                onChange={handleChange}
                className="mr-2 mt-1 cursor-pointer"
              />
              <label htmlFor="agreed" className="text-sm text-gray-700">
                I agree to the{' '}
                <a href="/terms" className="text-[#FDC700] hover:underline">
                  terms and conditions
                </a>
              </label>
            </div>

            <button
              type="submit"
              disabled={!isFormValid || isLoading}
              className={`w-full py-2 rounded font-medium ${
                isFormValid && !isLoading
                  ? 'bg-[#FDC700] text-white hover:bg-[#e6b500]'
                  : 'bg-gray-400 text-gray-200 cursor-not-allowed'
              }`}
            >
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </button>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-[#FDC700] hover:underline"
                >
                  Login
                </button>
              </p>
            </div>
          </form>
        ) : (
          // OTP Form
          <form className="w-full max-w-md space-y-6" onSubmit={handleOtpVerification}>
            <h2 className="text-3xl font-bold text-gray-800 text-center">Verify Your Email</h2>
            <p className="text-gray-600 text-center">
              We've sent a 6-digit code to {formData.email}
            </p>

            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Enter OTP"
              value={otp}
              onChange={handleOtpChange}
              maxLength={6}
              className="w-full px-4 py-2 border border-gray-300 rounded text-center text-lg focus:ring-2 focus:ring-[#FDC700]"
              required
            />

            <button
              type="submit"
              disabled={otp.length !== 6 || isLoading}
              className={`w-full py-2 rounded font-medium ${
                otp.length === 6 && !isLoading
                  ? 'bg-[#FDC700] text-white hover:bg-[#e6b500]'
                  : 'bg-gray-400 text-gray-200 cursor-not-allowed'
              }`}
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleBackToRegistration}
                className="text-sm text-[#FDC700] hover:underline"
              >
                Back to Registration
              </button>
            </div>
          </form>
        )}

        {/* Status Messages */}
        {message && <p className="text-green-500 text-center mt-4">{message}</p>}
        {error && <p className="text-red-500 text-center mt-4">{error}</p>}
      </div>

      {/* Right Section */}
      <div className="hidden md:flex w-1/2 flex-col items-center justify-center bg-gradient-to-br from-[#FDC700] via-[#F9D342] to-[#FDE68A] text-white p-10 relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-white/20 rounded-full blur-3xl"></div>

        <div className="bg-white p-4 rounded-full shadow-lg mb-6">
          <img
            src="https://cdn-icons-png.flaticon.com/128/743/743007.png"
            alt="Logo"
            className="w-24 h-24"
          />
        </div>

        <h1 className="text-4xl font-bold text-center">Smart Solution For All...!</h1>

        <p className="mt-4 text-gray-800 text-md text-center max-w-sm">
          Join us and explore smart solutions crafted for thinkers like you.
        </p>
      </div>
    </div>
  );
};

export default SignUpPage;