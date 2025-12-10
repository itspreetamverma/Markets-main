import React from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const OffersSection = () => {
  const images = [
    "https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2021/05/offer_banner_21-1-1-1.jpg",
    "https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2021/05/offer_banner_31-1-1-1.png",
    "https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2021/05/offer_banner_41-1-1-1.jpg"
  ];

  // Offer card component to avoid duplication
  const OfferCard = ({ item, index }) => (
    <Link to='/product' className="block">
      <div className="relative h-56 sm:h-64 m-2 overflow-hidden bg-gray-100 rounded-2xl shadow-lg group cursor-pointer transition-all duration-300 hover:shadow-xl">
        {/* Image with overlay effect */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
        
        <img
          src={item}
          alt={`Offer ${index + 1}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Text overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 z-20">
          <h3 className="text-lg font-bold">Special Offer {index + 1}</h3>
          <p className="text-sm">Shop now →</p>
        </div>
      </div>
    </Link>
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Mobile Swiper */}
      <div className="md:hidden">
        <Swiper
          modules={[Pagination, Navigation]}
          spaceBetween={16}
          slidesPerView={1}
          centeredSlides={false}
         
          className="offers-swiper"
        >
          {images.map((item, index) => (
            <SwiperSlide key={index}>
              <OfferCard item={item} index={index} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      
      {/* Desktop Grid */}
      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {images.map((item, index) => (
          <OfferCard key={index} item={item} index={index} />
        ))}
      </div>
    </section>
  );
};

export default OffersSection;