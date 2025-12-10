import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FaStar, FaShoppingCart, FaHeart } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import { addToCart } from "../Store/AuthCart";

const API_BASE_URL =  import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";


const ProductsTabSection = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("featured");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Get token from Redux auth state
  const token = useSelector((state) => state.auth?.token);

  // API URLs for tabs
  const API_MAP = {
    featured: `${API_BASE_URL}/ecomerce.com/v1/product/all-product?type=featured`,
    trending: `${API_BASE_URL}/ecomerce.com/v1/product/all-product?type=trending`,
    hot: `${API_BASE_URL}/ecomerce.com/v1/product/all-product?type=hot-sale`,
  };

  // Add to Cart handler
  const handleAddToCart = async (product) => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (product.stock === 0) {
      alert("This product is out of stock");
      return;
    }

    const cartItem = { productId: product.ref_Id, quantity: 1 };

    try {
      await dispatch(addToCart(cartItem));
      alert("Item added to cart!");
    } catch (err) {
      console.error("Add to cart error:", err);
      alert("Failed to add item to cart");
    }
  };

  // Fetch products when active tab changes
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await axios.get(API_MAP[activeTab]);
        setProducts(res.data?.products || []);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

  // Render star rating
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={`full-${i}`} className="text-[#FDC700]" />);
    }

    if (hasHalfStar) {
      stars.push(<FaStar key="half" className="text-[#FDC700]" />);
    }

    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<FaStar key={`empty-${i}`} className="text-gray-300" />);
    }

    return stars;
  };

  return (
    <div className="w-full py-10 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* ---------------- TABS ---------------- */}
        <div className="flex items-center justify-center md:justify-start gap-6 md:gap-8 border-b pb-2 overflow-x-auto">
          {["featured", "trending", "hot"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-lg font-semibold pb-2 px-1 transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? "text-[#FDC700] border-b-2 border-[#FDC700]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab === "featured" && "Featured Products"}
              {tab === "trending" && "Trending Products"}
              {tab === "hot" && "Hot Sale"}
            </button>
          ))}
        </div>

        {/* ---------------- CONTENT ---------------- */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-8">
          {/* LEFT 3 COLUMNS PRODUCTS */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FDC700]"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.slice(0, 6).map((p) => (
                  <div key={p._id} className="group">
                    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col">
                      {/* Product Image */}
                      <Link to={`/product/${p.ref_Id}`}>
                        <div className="relative border-2 overflow-hidden bg-gray-100 p-4 h-48 flex items-center justify-center">
                          <img
                            src={p.images?.[0] || p.thumbnail || `https://picsum.photos/seed/${p._id}/300/200`}
                            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                            alt={p.title}
                          />
                          {/* Discount Badge */}
                          {p.discountPrice && p.price && (
                            <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                              {Math.round(((p.price - p.discountPrice) / p.price) * 100)}% OFF
                            </div>
                          )}
                          {/* Hot Sale Badge */}
                          {activeTab === "hot" && (
                            <div className="absolute bottom-3 left-3 bg-[#FDC700] text-white text-xs font-bold px-2 py-1 rounded">
                              HOT
                            </div>
                          )}
                        </div>
                      </Link>

                      {/* Product Details */}
                      <div className="p-4 flex-grow flex flex-col">
                        <Link to={`/product/${p.ref_Id}`}>
                          <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2 group-hover:text-[#FDC700] transition-colors">
                            {p.title}
                          </h3>
                        </Link>

                        {/* Rating */}
                        <div className="flex items-center mb-2">
                          <div className="flex">{renderStars(p.averageRating || 0)}</div>
                          <span className="text-xs text-gray-500 ml-2">
                            ({p.ratingCount || 0})
                          </span>
                        </div>

                        {/* Price */}
                        <div className="flex items-center mt-auto">
                          <span className="text-lg font-bold text-[#FDC700]">
                            ₹{p.discountPrice || p.price}
                          </span>
                          {p.discountPrice && p.price && (
                            <span className="text-sm text-gray-500 line-through ml-2">
                              ₹{p.price}
                            </span>
                          )}
                        </div>

                        {/* Add to Cart Button */}
                        <button
                          onClick={() => handleAddToCart(p)}
                          className="mt-3 w-full cursor-pointer bg-[#FDC700] text-white py-2 rounded-lg hover:bg-[#e6b500] transition-colors flex items-center justify-center"
                        >
                          <FaShoppingCart className="mr-2" />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT SIDE BANNER IMAGE */}
          <div className="hidden lg:block">
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <img
                src="https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2018/07/card-1.png"
                className="w-full h-auto"
                alt="Promo"
              />
              <div className="p-4">
                <h3 className="font-bold text-lg text-gray-800 mb-2">Special Offer</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Get up to 30% off on selected items. Limited time only!
                </p>
                <Link to="/product">
                  <button className="w-full cursor-pointer bg-[#FDC700] text-white py-2 rounded-lg hover:bg-[#e6b500] transition-colors">
                    Shop Now
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsTabSection;
