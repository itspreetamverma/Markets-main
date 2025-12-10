import React, { useState, useEffect } from 'react';
// --- Firebase Placeholder Setup (MANDATORY BOILERPLATE) ---
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

const HeroSection = () => {
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Simulated useEffect for Firebase Initialization and Auth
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
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 py-12 md:py-16">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid bg-repeat" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FED700' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}></div>
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Hero Banner - Left Side */}
          <div className="flex-1 relative group">
            <div className="relative bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl overflow-hidden min-h-[450px] flex items-center p-8 md:p-12 shadow-2xl transform transition-transform duration-500 group-hover:scale-[1.01]">
              {/* Background Image with Overlay */}
              <div 
                className="absolute inset-0 bg-cover bg-center opacity-30 transition-opacity duration-700"
                style={{ backgroundImage: "url(https://images.unsplash.com/photo-1605722249429-a27ed2ab8d6c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80)" }}
              ></div>
              
              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400 rounded-full filter blur-3xl opacity-20 -mr-32 -mt-32"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500 rounded-full filter blur-3xl opacity-20 -ml-24 -mb-24"></div>
              
              {/* Content */}
              <div className="relative z-10 text-white max-w-2xl">
                <div className="inline-block bg-yellow-500 text-gray-900 text-sm font-bold px-4 py-1 rounded-full mb-4 transform transition-transform duration-300 group-hover:scale-105">
                  LIMITED TIME OFFER
                </div>
                <h2 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
                  SHOP WISE WITH <span className="text-yellow-400">PRICE COMPARISONS</span>
                </h2>
                <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-lg">
                  Compare prices across thousands of stores and find the best deals on your favorite products.
                </p>
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                  <button className="bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold py-3 px-8 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center">
                    <span>VIEW COLLECTION</span>
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                    </svg>
                  </button>
                  <button className="bg-transparent hover:bg-white/10 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 border-2 border-white/50 hover:border-white shadow-lg flex items-center justify-center">
                    <span>CATEGORIES</span>
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                    </svg>
                  </button>
                </div>
                
                {/* Slide Indicators */}
                <div className="flex mt-10 space-x-2">
                  {[0, 1, 2].map((index) => (
                    <button 
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`w-3 h-3 rounded-full transition-all duration-300 ${currentSlide === index ? 'bg-yellow-400 w-8' : 'bg-white/30'}`}
                      aria-label={`Go to slide ${index + 1}`}
                    ></button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Side Banners */}
          <div className="flex-none w-full lg:w-1/3 flex flex-col gap-8">
            {/* Top Right Banner */}
            <div className="relative group">
              <div className="relative bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl overflow-hidden h-[200px] flex items-center justify-center p-6 shadow-xl transform transition-transform duration-500 group-hover:scale-[1.02]">
                {/* Background Image with Overlay */}
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-30 transition-opacity duration-700"
                  style={{ backgroundImage: "url(https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80)" }}
                ></div>
                
                {/* Decorative Element */}
                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-full p-2">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                
                <div className="relative z-10 text-white text-center">
                  <div className="inline-block bg-black/20 backdrop-blur-sm text-xs font-bold px-3 py-1 rounded-full mb-2">
                    FLASH SALE
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold mb-1">TOP PICKS IN</h3>
                  <p className="text-lg md:text-xl font-semibold mb-2">TECH & MORE</p>
                  <p className="text-sm opacity-90">Limited time offers</p>
                </div>
              </div>
            </div>

            {/* Bottom Right Banner */}
            <div className="relative group">
              <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl overflow-hidden h-[200px] flex items-center justify-center p-6 shadow-xl transform transition-transform duration-500 group-hover:scale-[1.02]">
                {/* Background Image with Overlay */}
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-30 transition-opacity duration-700"
                  style={{ backgroundImage: "url(https://images.unsplash.com/photo-1558002038-1055e2d9d16d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80)" }}
                ></div>
                
                {/* Decorative Element */}
                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-full p-2">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                </div>
                
                <div className="relative z-10 text-white text-center">
                  <div className="inline-block bg-black/20 backdrop-blur-sm text-xs font-bold px-3 py-1 rounded-full mb-2">
                    SECURITY SPECIAL
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold mb-1">KERUI</h3>
                  <p className="text-lg md:text-xl font-semibold mb-2">ENJOY THE SECURITY</p>
                  <p className="text-sm opacity-90">Up to 40% off</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          {[
            { title: "Price Comparison", desc: "Compare prices across thousands of stores", icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" },
            { title: "Best Deals", desc: "Find the best deals on your favorite products", icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
            { title: "Fast Delivery", desc: "Get your products delivered quickly", icon: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }
          ].map((feature, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow duration-300 flex items-start space-x-4">
              <div className="bg-yellow-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={feature.icon}></path>
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-1">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {!isAuthReady && (
        <div className="fixed bottom-4 right-4 bg-yellow-500 text-gray-900 text-sm font-medium px-4 py-2 rounded-lg shadow-lg flex items-center">
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Initializing Firebase...
        </div>
      )}
    </section>
  );
};

export default HeroSection;