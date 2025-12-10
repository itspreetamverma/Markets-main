import React, { useEffect, useState } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { userLogin } from '../Store/authSlice'

const Login = () => {
  const [formData,setFormData] = useState({
    email : '',
    password : ''
  })
  const [showPassword,setShowPassword] = useState(false)

  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { isLoading, error, message} = useSelector((state)=>state.auth)

  const handleChange = (e) => {
    const {name,value} = e.target
    setFormData(prev => ({...prev,[name] : value}))
  }
  const handleLogin = (e) => {
    e.preventDefault()
    dispatch(
      userLogin({
        email : formData.email,
        password : formData.password
      })
    )
  }
  useEffect(()=>{
    if (message === 'Login successful') {
      const timer = setTimeout(()=>{
        navigate('/')
      },2000)
      return () => clearTimeout(timer)
    }
  },[message,navigate])
  return (
    <div className="flex h-screen font-sans">
          {/* Left Section - Form */}
          <div className="w-full md:w-1/2 grid items-center justify-center bg-white px-8">
            <form className="w-full max-w-md space-y-6" onSubmit={handleLogin}>
              <h2 className="text-3xl font-bold text-gray-800 text-center">Login to Your Account</h2>
    
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
                required
              />
    
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
                  required
                />
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-3 transform -translate-y-1/2 cursor-pointer text-gray-500"
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </span>
              </div>
    
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-2 rounded cursor-pointer transition-all ${
                  !isLoading
                    ? 'bg-[#FDC700] text-white hover:bg-[#e6b500]'
                    : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                }`}
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </button>
    
              {error && <p className="text-red-500 text-center">{error}</p>}
    
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="text-sm text-[#FDC700] cursor-pointer hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
    
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/signup')}
                    className="text-[#FDC700] cursor-pointer hover:underline"
                  >
                    Sign Up
                  </button>
                </p>
              </div>
            </form>
          </div>
    
          {/* Right Section - Branding */}
          <div className="hidden md:flex w-1/2 flex-col items-center justify-center bg-gradient-to-br from-[#FDC700] via-[#F9D342] to-[#FDE68A] text-white p-10 relative overflow-hidden">
            <div className="absolute -top-20 -left-20 w-80 h-80 bg-white/20 rounded-full blur-3xl z-0"></div>
    
            <div className="bg-white p-4 rounded-full shadow-lg mb-6 z-10">
              <img
                src="https://cdn-icons-png.flaticon.com/128/743/743007.png"
                alt="Logo"
                className="w-24 h-24"
              />
            </div>
    
            <h1 className="text-4xl font-bold text-center z-10">Welcome Back!</h1>
    
            <p className="mt-4 text-gray-800 text-md text-center max-w-sm z-10">
              Login to access your dashboard and manage your account.
            </p>
          </div>
        </div>
  )
}

export default Login