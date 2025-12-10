import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { forgotPassword, resetPassword, setForgotPasswordToken, verifyForgotOtp } from '../Store/authSlice'

const ForgotPasswordPage = () => {
    const [email,setEmail] = useState('')
    const [otp,setOtp] = useState('')
    const [newPassword,setNewPassword] = useState('')
    const [confirmNewPassword,setConfirmNewPassword] = useState('')

    const navigate = useNavigate()
    const dispatch = useDispatch()
    const {isLoading, error, message, forgotPasswordToken, forgotPasswordStep} = useSelector((state)=>state.auth)

    const handleEmailSubmit = (e) => {
        e.preventDefault()
        dispatch(forgotPassword(email))
    }

    const handleOtpSubmit = (e) => {
        e.preventDefault()
        dispatch(
            verifyForgotOtp({
                otp,
                token : forgotPasswordToken,
            })
        )
    }

    const handlePasswordSubmit = (e) => {
        e.preventDefault()
        dispatch(
            resetPassword({
                newPassword,
                confirmNewPassword,
                token : forgotPasswordToken
            })
        )
    }

    useEffect(() => {
        if (forgotPasswordStep === 0 && message === 'Password reset successfully') {
            const timer = setTimeout(()=>{
                navigate('/login')
            },0)
            return () => clearTimeout(timer)
        }
    },[forgotPasswordStep,message,navigate])


  return (
     <div className="flex h-screen font-sans">
      {/* Left Section - Form */}
      <div className="w-full md:w-1/2 grid items-center justify-center bg-white px-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-6">
          {forgotPasswordStep === 0 ? (
            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div className="text-center mb-6">
                <div className="mx-auto bg-[#F0B800] w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-800">Reset Password</h2>
                <p className="text-gray-600 mt-2">
                  Enter your email address and we'll send you an OTP to reset your password.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F0B800] focus:border-transparent transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || !email}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  !isLoading && email
                    ? 'bg-[#F0B800] text-white shadow-md hover:bg-[#d4a500] hover:shadow-lg transform hover:-translate-y-0.5'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending OTP...
                  </div>
                ) : (
                  'Send OTP'
                )}
              </button>

              <div className="text-center pt-4">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-sm text-[#F0B800] font-medium cursor-pointer hover:text-[#d4a500] hover:underline"
                >
                  Back to Login
                </button>
              </div>
            </form>
          ) : forgotPasswordStep === 1 ? (
            <form onSubmit={handleOtpSubmit} className="space-y-6">
              <div className="text-center mb-6">
                <div className="mx-auto bg-[#F0B800] w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-800">Enter OTP</h2>
                <p className="text-gray-600 mt-2">
                  We've sent a 6-digit code to <span className="font-medium text-[#F0B800]">{email}</span>
                </p>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">Verification Code</label>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F0B800] focus:border-transparent text-center text-lg tracking-widest transition-all"
                  maxLength={6}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  !isLoading && otp.length === 6
                    ? 'bg-[#F0B800] text-white shadow-md hover:bg-[#d4a500] hover:shadow-lg transform hover:-translate-y-0.5'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying...
                  </div>
                ) : (
                  'Verify OTP'
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div className="text-center mb-6">
                <div className="mx-auto bg-[#F0B800] w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-800">Create New Password</h2>
                <p className="text-gray-600 mt-2">
                  Your new password must be different from previous passwords.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F0B800] focus:border-transparent transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F0B800] focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !newPassword || !confirmNewPassword}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  !isLoading && newPassword && confirmNewPassword
                    ? 'bg-[#F0B800] text-white shadow-md hover:bg-[#d4a500] hover:shadow-lg transform hover:-translate-y-0.5'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Resetting Password...
                  </div>
                ) : (
                  'Reset Password'
                )}
              </button>
            </form>
          )}

          {/* Status Messages */}
          {message && (
            <div className="mt-4 p-3 bg-green-100 text-green-700 rounded-lg border border-green-200 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {message}
            </div>
          )}
          {error && (
            <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg border border-red-200 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Right Section - Branding */}
      <div className="hidden md:flex w-1/2 flex-col items-center justify-center bg-gradient-to-br from-[#F0B800] to-[#d4a500] text-white p-10 relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-white/20 rounded-full blur-3xl z-0"></div>
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white/20 rounded-full blur-3xl z-0"></div>

        <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl shadow-2xl mb-8 z-10 border border-white/20">
          <div className="bg-white p-4 rounded-full shadow-lg">
            <img
              src="https://cdn-icons-png.flaticon.com/128/743/743007.png"
              alt="Logo"
              className="w-24 h-24"
            />
          </div>
        </div>

        <h1 className="text-5xl font-bold text-center mb-4 z-10">Reset Your Password</h1>

        <p className="mt-4 text-white/90 text-lg text-center max-w-md z-10">
          Follow the steps to reset your password and regain access to your account.
        </p>

        <div className="mt-12 flex space-x-4 z-10">
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
              forgotPasswordStep >= 0 ? 'bg-white text-[#F0B800]' : 'bg-white/20'
            }`}>
              <span className="font-bold">1</span>
            </div>
            <span className="text-sm">Email</span>
          </div>
          
          <div className="flex-1 h-1 bg-white/30 self-center mb-6"></div>
          
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
              forgotPasswordStep >= 1 ? 'bg-white text-[#F0B800]' : 'bg-white/20'
            }`}>
              <span className="font-bold">2</span>
            </div>
            <span className="text-sm">OTP</span>
          </div>
          
          <div className="flex-1 h-1 bg-white/30 self-center mb-6"></div>
          
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
              forgotPasswordStep >= 2 ? 'bg-white text-[#F0B800]' : 'bg-white/20'
            }`}>
              <span className="font-bold">3</span>
            </div>
            <span className="text-sm">Reset</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPasswordPage