import React from "react";
import { FaCheckCircle, FaShoppingBag, FaHome, FaBox, FaTruck } from "react-icons/fa";
import { Link } from "react-router-dom";

const SuccessPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-emerald-600 flex flex-col justify-center items-center text-white px-6 py-12">
      {/* Success Card */}
      <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 md:p-12 max-w-md w-full text-center transform transition-all duration-500 hover:scale-[1.02]">
        {/* Animated Tick Icon */}
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-white/20 rounded-full animate-ping"></div>
          <FaCheckCircle className="text-white mx-auto relative z-10" size={100} />
        </div>

        {/* Success Message */}
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Order Placed Successfully!</h1>
        
        <p className="text-lg md:text-xl opacity-90 mb-8">
          Thank you for your purchase. Your order has been placed and is being processed.
        </p>

        {/* Order Status Steps */}
        <div className="flex justify-between mb-10 relative">
          <div className="absolute top-5 left-0 right-0 h-1 bg-white/30 z-0"></div>
          
          <div className="flex flex-col items-center relative z-10">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mb-2">
              <FaShoppingBag className="text-green-600" />
            </div>
            <span className="text-xs">Order</span>
          </div>
          
          <div className="flex flex-col items-center relative z-10">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mb-2">
              <FaBox className="text-green-600" />
            </div>
            <span className="text-xs">Packed</span>
          </div>
          
          <div className="flex flex-col items-center relative z-10">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mb-2">
              <FaTruck className="text-green-600" />
            </div>
            <span className="text-xs">Delivered</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/orders"
            className="bg-white text-green-600 font-bold px-6 py-3 rounded-xl shadow-lg hover:bg-gray-100 transition-all duration-300 transform hover:-translate-y-1 flex items-center justify-center"
          >
            <FaBox className="mr-2" />
            View Orders
          </Link>

          <Link
            to="/"
            className="bg-transparent border-2 border-white text-white font-bold px-6 py-3 rounded-xl hover:bg-white/10 transition-all duration-300 transform hover:-translate-y-1 flex items-center justify-center"
          >
            <FaHome className="mr-2" />
            Back to Home
          </Link>
        </div>
      </div>

      {/* Additional Info */}
      <div className="mt-8 text-center text-white/80 max-w-lg">
        <p className="mb-2">A confirmation email has been sent to your registered email address.</p>
        <p>Order ID: #ORD{Math.floor(Math.random() * 1000000)}</p>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-10 left-10 w-16 h-16 rounded-full bg-white/10 animate-bounce"></div>
      <div className="absolute bottom-20 right-10 w-24 h-24 rounded-full bg-white/10 animate-bounce" style={{ animationDelay: '0.5s' }}></div>
      <div className="absolute top-1/3 right-1/4 w-12 h-12 rounded-full bg-white/10 animate-bounce" style={{ animationDelay: '1s' }}></div>
    </div>
  );
};

export default SuccessPage;