import React from "react";
import { Link } from "react-router-dom";
import {
  FaTruck,
  FaRupeeSign,
  FaStore,
  FaUserShield,
  FaCheckCircle,
  FaChartBar,
} from "react-icons/fa";

const PublicSellerHome = () => {
  return (
    <div className="pb-20 bg-gray-50">

      {/* HERO SECTION */}
      <div className="bg-gradient-to-r from-[#FDC700] to-[#FDC700]/90 text-white py-16 px-6 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full -ml-24 -mb-24"></div>
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900">
            Start Your Business Online — Sell on Our Marketplace
          </h1>
          <p className="text-lg md:text-xl mb-8 text-gray-800 max-w-3xl mx-auto">
            Join thousands of sellers earning daily by selling products online.
            Easy setup, fast payments, and full support.
          </p>

          <Link
            to="/seller/sellersignup"
            className="bg-white text-[#FDC700] font-bold px-8 py-4 rounded-lg shadow-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 inline-block"
          >
            Become a Seller
          </Link>
        </div>
      </div>

      {/* WHY SELL WITH US */}
      <div className="max-w-6xl mx-auto px-6 mt-16">
        <h2 className="text-3xl font-bold text-center mb-4 text-gray-900">
          Why Sell on Our Platform?
        </h2>
        <p className="text-gray-600 text-center mb-10 max-w-2xl mx-auto">
          Discover the benefits of joining our marketplace community
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {[ 
            { icon: <FaRupeeSign />, title: "Lowest Commission", desc: "Earn more profits with our lowest marketplace fees." },
            { icon: <FaTruck />, title: "Fast Delivery Network", desc: "Ship across India with our trusted courier partners." },
            { icon: <FaStore />, title: "Start in 10 Minutes", desc: "Easy registration, no GST needed for some categories." },
          ].map((item, i) => (
            <div key={i} className="bg-white shadow-lg p-8 rounded-xl text-center hover:shadow-xl transition-shadow duration-300 border border-gray-100">
              <div className="text-5xl text-[#FDC700] mb-4">{item.icon}</div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">{item.title}</h3>
              <p className="text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div className="max-w-6xl mx-auto px-6 mt-20">
        <h2 className="text-3xl font-bold text-center mb-4 text-gray-900">How It Works</h2>
        <p className="text-gray-600 text-center mb-10 max-w-2xl mx-auto">
          Simple steps to start selling on our platform
        </p>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            { step: "1", title: "Register", desc: "Sign up using mobile & email." },
            { step: "2", title: "Add Products", desc: "Upload product details easily." },
            { step: "3", title: "Start Selling", desc: "Receive orders from customers." },
            { step: "4", title: "Get Paid", desc: "Fast & secure bank settlements." },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white shadow-lg p-6 rounded-xl text-center hover:shadow-xl transition-shadow duration-300 border border-gray-100"
            >
              <div className="w-16 h-16 bg-[#FDC700]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="text-3xl text-[#FDC700] font-bold">{item.step}</div>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-gray-900">{item.title}</h3>
              <p className="text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <div className="max-w-6xl mx-auto px-6 mt-20">
        <h2 className="text-3xl font-bold text-center mb-4 text-gray-900">
          Powerful Tools For Sellers
        </h2>
        <p className="text-gray-600 text-center mb-10 max-w-2xl mx-auto">
          Everything you need to grow your online business
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <FaUserShield />,
              title: "Secure Payments",
              desc: "100% safe & fast settlements.",
            },
            {
              icon: <FaCheckCircle />,
              title: "Verified Customers",
              desc: "Reduce returns and fraud orders.",
            },
            {
              icon: <FaChartBar />,
              title: "Business Analytics",
              desc: "Track sales, traffic & trends.",
            },
          ].map((item, i) => (
            <div key={i} className="bg-white shadow-lg p-8 rounded-xl hover:shadow-xl transition-shadow duration-300 border border-gray-100">
              <div className="text-5xl text-[#FDC700] mb-4">{item.icon}</div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">{item.title}</h3>
              <p className="text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA SECTION */}
      <div className="mt-20 bg-gradient-to-r from-[#FDC700] to-[#FDC700]/90 text-white py-16 text-center relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full -ml-24 -mb-24"></div>
        
        <div className="max-w-3xl mx-auto relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">Ready to Start Selling?</h2>
          <p className="text-lg md:text-xl mb-8 text-gray-800 max-w-2xl mx-auto">
            Register now and grow your online business with our platform.
          </p>

          <Link
            to="/seller/sellersignup"
            className="bg-white text-[#FDC700] font-bold px-8 py-4 rounded-lg shadow-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 inline-block"
          >
            Join as Seller
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PublicSellerHome;