import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FaRegHeart, FaHeart, FaShoppingCart, FaStar, FaChevronRight, FaFilter } from "react-icons/fa";
import Toast from "./Toast";

const CategorySection = ({
  title,
  categories = [],
  bannerImg,
  centerImg,
  apiURL,
  limit = 8,
}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistItems, setWishlistItems] = useState({});
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const navigate = useNavigate()

  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(apiURL);
        setProducts(res.data?.products || []);
        setLoading(false);
      } catch (error) {
        console.error("Fetch Error:", error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [apiURL]);

  // Fetch user's wishlist
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:3000/ecomerce.com/v1/wishlist/view-wishlist", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const wishlist = res.data.wishlist || [];
        const wishlistMap = {};
        wishlist.forEach(item => {
          wishlistMap[item.productId] = true; 
        });
        setWishlistItems(wishlistMap);
      } catch (error) {
        console.error("Error fetching wishlist:", error);
      }
    };

    fetchWishlist();
  }, []);

  // Add to cart using backend API
  const handleAddToCart = async (product) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate('/login')
      }
      await axios.post("http://localhost:3000/ecomerce.com/v1/cart/add", {
        productId: product.ref_Id,
        quantity: 1
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setToastMessage(`${product.title} added to cart!`);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error("Error adding to cart:", error);
      setToastMessage("Failed to add to cart");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  // Toggle wishlist using backend API
  const handleWishlistToggle = async (product) => {
    const productId = product.ref_Id;
    const isInWishlist = wishlistItems[productId];
    const token = localStorage.getItem("token");
    if (!token) {
      navigate('/login')
    }
    
    try {
      if (isInWishlist) {
        await axios({
          method: 'delete',
          url: `http://localhost:3000/ecomerce.com/v1/wishlist/remove-from-wishlist/${productId}`,
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
        setWishlistItems(prev => {
          const newWishlist = { ...prev };
          delete newWishlist[productId];
          return newWishlist;
        });
        setToastMessage(` removed from wishlist!`);
      } else {
        await axios({
          method: 'post',
          url: `http://localhost:3000/ecomerce.com/v1/wishlist/add-to-wishlist/${productId}`,
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
        setWishlistItems(prev => ({ ...prev, [productId]: true }));
        setToastMessage(` added to wishlist!`);
      }
      
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error("Error updating wishlist:", error);
      if (error.response) {
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
      }
      setToastMessage("Failed to update wishlist");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  if (loading)
    return <p className="text-center p-6 font-semibold">Loading...</p>;

  const displayProducts = products.slice(0, limit);

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
      <Toast message={toastMessage} show={showToast} />
      
      <div className="max-w-7xl mx-auto">
        <div className="text-start mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{title}</h2>
          <div className="w-16 h-1 bg-[#FDC700]"></div>
        </div>

        {/* Mobile Categories Header */}
        <div className="lg:hidden mb-6">
          <div 
            className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm cursor-pointer"
            onClick={() => setShowCategories(!showCategories)}
          >
            <div className="flex items-center">
              <FaFilter className="text-[#FDC700] mr-2" />
              <span className="font-medium">Categories</span>
            </div>
            <FaChevronRight className={`transform transition-transform ${showCategories ? 'rotate-90' : ''}`} />
          </div>
          
          {/* Mobile Categories List */}
          {showCategories && (
            <div className="mt-2 bg-white rounded-xl shadow-sm p-4">
              <ul className="space-y-3">
                {categories.map((cat, i) => (
                  <li key={i} className="group">
                    <div className="flex items-center cursor-pointer group-hover:bg-gray-50 p-2 rounded-lg transition-all duration-300">
                      <div className="w-2 h-2 bg-[#FDC700] rounded-full mr-3 opacity-70 group-hover:opacity-100"></div>
                      <span className="text-base font-medium group-hover:translate-x-1 transition-transform duration-300">
                        {cat}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* LEFT CATEGORY BOX - Hidden on mobile */}
          <div className="hidden lg:block col-span-1 bg-gradient-to-br from-[#FDC700] to-[#F0B800] text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
            <h2 className="text-2xl font-bold mb-6">Categories</h2>

            <ul className="space-y-3">
              {categories.map((cat, i) => (
                <li key={i} className="group">
                  <div className="flex items-center cursor-pointer group-hover:bg-white/20 p-2 rounded-lg transition-all duration-300">
                    <div className="w-2 h-2 bg-white rounded-full mr-3 opacity-70 group-hover:opacity-100"></div>
                    <span className="text-lg font-medium group-hover:translate-x-1 transition-transform duration-300">
                      {cat}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="absolute bottom-0 right-0 w-full h-full opacity-20">
              <img src={bannerImg} className="w-full h-full object-contain" alt="Banner" />
            </div>
          </div>

          {/* CENTER IMAGE - Different layout for mobile */}
          <div className="col-span-1 lg:col-span-1">
            <div className="relative w-full h-48 sm:h-64 lg:h-full rounded-2xl overflow-hidden shadow-lg group">
              <img 
                src={centerImg} 
                className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-110" 
                alt="Main" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-4 sm:p-6">
                <h3 className="text-white text-lg sm:text-xl font-bold">Special Collection</h3>
              </div>
            </div>
          </div>

          {/* RIGHT PRODUCT GRID - Responsive grid */}
          <div className="col-span-1 lg:col-span-2">
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayProducts.map((p) => {
                const isInWishlist = wishlistItems[p.ref_Id] || false;
                return (
                  <div 
                    key={p._id} 
                    className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col h-full"
                  >
                    {/* Product Image */}
                    <div className="relative h-32 sm:h-40 bg-gray-50 flex items-center justify-center p-3">
                      <Link to={`/product/${p.ref_Id}`} className="w-full h-full flex items-center justify-center">
                        <img
                          src={p.images?.[0] || p.thumbnail}
                          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
                          alt={p.title}
                        />
                      </Link>
                      
                      {/* Discount Badge */}
                      {p.discountPrice && (
                        <div className="absolute top-2 left-2 bg-[#FDC700] text-gray-900 text-xs font-bold px-2 py-1 rounded-full">
                          {Math.round(((p.price - p.discountPrice) / p.price) * 100)}% OFF
                        </div>
                      )}
                      
                      {/* Favorite Button */}
                      <button 
                        onClick={() => handleWishlistToggle(p)}
                        className={`absolute cursor-pointer top-2 right-2 p-1.5 sm:p-2 rounded-full shadow-md hover:shadow-lg transition-all duration-300 ${
                          isInWishlist 
                            ? "bg-white text-red-500" 
                            : "bg-white text-gray-400 hover:text-red-500"
                        }`}
                      >
                        {isInWishlist ? (
                          <FaHeart className="text-sm sm:text-lg" />
                        ) : (
                          <FaRegHeart className="text-sm sm:text-lg" />
                        )}
                      </button>
                    </div>

                    {/* Product Details */}
                    <div className="p-3 sm:p-4 flex flex-col flex-grow">
                      <Link to={`/product/${p.ref_Id}`} className="flex-grow">
                        <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-[#FDC700] transition-colors duration-300 line-clamp-2 text-sm sm:text-base">
                          {p.title}
                        </h3>
                      </Link>

                      {/* Rating */}
                      <div className="flex items-center mb-2">
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <FaStar key={i} className="text-xs" />
                          ))}
                        </div>
                        <span className="text-gray-500 text-xs ml-1">(24)</span>
                      </div>

                      {/* Price */}
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center space-x-1">
                          {p.discountPrice && (
                            <span className="line-through text-gray-400 text-xs">
                              ₹{p.price}
                            </span>
                          )}
                          <span className="text-[#FDC700] font-bold text-sm sm:text-base">
                            ₹{p.discountPrice || p.price}
                          </span>
                        </div>
                        
                        {/* Add to Cart Button */}
                        <button 
                          onClick={() => handleAddToCart(p)}
                          className="bg-gray-900 hover:bg-gray-800 cursor-pointer text-white p-1.5 sm:p-2 rounded-lg transition-all duration-300 transform hover:scale-105"
                        >
                          <FaShoppingCart className="text-xs sm:text-sm" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* View All Button */}
        <div className="text-center mt-8">
          <Link
            to="/product"
            className="inline-flex items-center px-5 py-2.5 sm:px-6 sm:py-3 bg-[#FDC700] hover:bg-[#F0B800] text-gray-900 font-bold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md text-sm sm:text-base"
          >
            <span>View All Products</span>
            <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CategorySection;