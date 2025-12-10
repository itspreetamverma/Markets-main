import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// --- Firebase Placeholder Setup (MANDATORY BOILERPLATE) ---
const firebaseConfig =
  typeof __firebase_config !== "undefined"
    ? JSON.parse(__firebase_config)
    : {};

const appId = typeof __app_id !== "undefined" ? __app_id : "default-app-id";

const initialAuthToken =
  typeof __initial_auth_token !== "undefined"
    ? __initial_auth_token
    : null;

const HeroSection = () => {
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Simulated Firebase Initialization
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAuthReady(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  // Auto-rotate slides
  useEffect(() => {
    if (!isAuthReady) return;

    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev === 2 ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(slideInterval);
  }, [isAuthReady]);

  return (
    <section className="relative overflow-hidden bg-white py-12 md:py-16">
      
      {/* Background Pattern */}
      <div
        className="absolute inset-0 bg-grid bg-repeat"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FDC700' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        }}
      ></div>

      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-[#FDC700] rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#FDC700] rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-1/2 w-64 h-64 bg-[#FDC700] rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Hero Banner */}
          <div className="flex-1 relative group">
            <div className="relative rounded-3xl overflow-hidden min-h-[450px] flex items-center p-8 md:p-12 shadow-xl transform transition-all duration-500 group-hover:shadow-2xl group-hover:-translate-y-1">

              {/* Background Image with Overlay */}
              <div
                className="absolute inset-0 bg-cover bg-center duration-700"
                style={{
                  backgroundImage:
                    "url(https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2018/06/slider_bg_71.jpg)",
                }}
              ></div>
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40"></div>

              {/* Content */}
              <div className="relative z-10 text-white mt-10 max-w-2xl">
                <div className="inline-flex items-center bg-[#FDC700] text-gray-900 text-sm font-bold px-4 py-2 rounded-full mb-6 transform transition-all duration-300 group-hover:scale-105 shadow-lg">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  LIMITED TIME OFFER
                </div>

                <h2 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
                  SHOP WISE WITH{" "}
                  <span className="text-[#FDC700]">PRICE COMPARISONS</span>
                </h2>

                <p className="text-lg md:text-xl text-gray-200 mb-10 max-w-lg leading-relaxed">
                  Compare prices across thousands of stores and find the best deals on your favorite products.
                </p>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
                  <Link to='/product'>
                  <button className="bg-transparent cursor-pointer hover:bg-white/10 text-white font-bold py-4 px-10 rounded-xl border-2 border-white/30 hover:border-white transition-all duration-300 shadow-lg flex items-center justify-center group">
                    <span>View Collection</span>
                    <svg className="w-5 h-5 ml-2 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                    </svg>
                  </button>
                  </Link>

                 
                </div>

                {/* Slide Indicators */}
                <div className="flex mt-12 space-x-3">
                  {[0, 1, 2].map((index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`h-3 rounded-full transition-all duration-300 ${
                        currentSlide === index 
                          ? "bg-[#FDC700] w-10" 
                          : "bg-white/30 hover:bg-white/50"
                      }`}
                    ></button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Side Banners */}
          <div className="flex-none w-full lg:w-1/3 flex flex-col justify-center items-stretch gap-6">

            {/* Top Banner */}
            <div className="relative group">
              <div className="relative rounded-3xl overflow-hidden h-[250px] p-6 shadow-lg transform transition-all duration-500 group-hover:shadow-xl group-hover:-translate-y-1">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{
                    backgroundImage:
                      "url(https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2021/05/banner-campaign-51-1-1.png)",
                  }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                
                {/* Banner Content */}
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <div className="inline-block bg-[#FDC700] text-gray-900 text-xs font-bold px-3 py-1 rounded-full mb-3">
                    NEW ARRIVAL
                  </div>
                  <h3 className="text-xl font-bold mb-2">Summer Collection</h3>
                  <p className="text-sm text-gray-200 mb-4">Up to 50% off on selected items</p>
                  <Link to='/product'>
                  <button className="text-sm cursor-pointer font-semibold flex items-center text-[#FDC700] hover:text-white transition-colors duration-300">
                    Shop Now
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                  </button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom Banner */}
            <div className="relative group">
              <div className="relative rounded-3xl overflow-hidden h-[250px] p-6 shadow-lg transform transition-all duration-500 group-hover:shadow-xl group-hover:-translate-y-1">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{
                    backgroundImage:
                      "url(https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2021/10/banner-campaign-61-1.jpg)",
                  }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                
                {/* Banner Content */}
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <div className="inline-block bg-[#FDC700] text-gray-900 text-xs font-bold px-3 py-1 rounded-full mb-3">
                    LIMITED EDITION
                  </div>
                  <h3 className="text-xl font-bold mb-2">Gadgets & Tech</h3>
                  <p className="text-sm text-gray-200 mb-4">Latest tech at unbeatable prices</p>
                  <Link to='/product'>
                  <button className="text-sm font-semibold flex items-center text-[#FDC700] hover:text-white transition-colors duration-300">
                    Explore Deals
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                  </button>
                  </Link>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Custom Animation Styles */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </section>
  );
};

export default HeroSection;