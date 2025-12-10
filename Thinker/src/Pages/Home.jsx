import React from 'react'
import HomeHero from '../Components/HomeHero'
import HomeCategories from '../Components/HomeFiles/HomeCategories'
import ProductSection from './ProductSection'
import OffersSection from '../Components/OfferSection'
import TopCategories from '../Components/TopCategories'
import HotSaleSection from '../Components/HotSection'
import CategorySection from '../Components/WomenSection'
import ProductsTabSection from './ProductTabSection'

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000"; //


const Home = () => {
  return (
    <div>
      <section>
        <HomeHero/>
        <OffersSection/>
        <TopCategories/>
        <HotSaleSection/>
        
  <CategorySection
   title="Women Clothing"
  categories={[
    "Shirts",
    "T-Shirts",
    "Jeans",
    "Jackets",
    "Shoes",
    "Accessories",
  ]}
  bannerImg="https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2018/07/women_bg-1.jpg"
  centerImg="https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2018/07/product-block-slider-women-4-1.jpg"
  apiURL= {`${API_BASE_URL}/ecomerce.com/v1/product/all-product?category=men`}
  limit={8}/>

  <CategorySection
   title="Men Clothing"
  categories={[
    "Shirts",
    "T-Shirts",
    "Jeans",
    "Jackets",
    "Shoes",
    "Accessories",
  ]}
  bannerImg="https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2018/07/man_bg-1-1.jpg"
  centerImg="https://www.shutterstock.com/image-photo/middle-age-businessman-business-casual-600nw-2137416763.jpg"
  apiURL={`${API_BASE_URL}/ecomerce.com/v1/product/all-product?category=men`}
  limit={8}/>
  <CategorySection
   title="Mobile Accessories"
  categories={[
    "Shirts",
    "T-Shirts",
    "Jeans",
    "Jackets",
    "Shoes",
    "Accessories",
  ]}
  bannerImg="https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2018/07/laptop_bg-1-1.jpg"
  centerImg="https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2018/07/phone_bg-1-1.jpg"
  apiURL={`${API_BASE_URL}/ecomerce.com/v1/product/all-product?category=men`}
  limit={8}/>

  <ProductsTabSection/>
      </section>
    </div>
  )
}

export default Home
