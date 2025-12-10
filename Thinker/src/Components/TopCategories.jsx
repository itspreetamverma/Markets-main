import axios from "axios";
import React, { useEffect, useState, useMemo } from "react";
import { FaRegHeart, FaHeart, FaEye, FaShoppingCart, FaStar } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, addToWishlist, removeFromWishlist } from "../Store/AuthCart";
import Toast from "./Toast";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

const TopCategories = () => {
  const navigate = useNavigate()
  const { token } = useSelector(state => state.auth || {})
  const dispatch = useDispatch();
  const wishlist = useSelector(state => state.cart.wishlist || []);

 const wishlistIds = useMemo(
  () => new Set(wishlist.map(item => 
    item.refId || item.ref_Id || item._id || item
  )),
  [wishlist]
);


  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [hoveredProduct, setHoveredProduct] = useState(null);

  // Fetch products
  const fetchProducts = async () => {
    try {
      const res = await axios.get(
        `${API_BASE_URL}/ecomerce.com/v1/product/all-product`
      );
      const allProducts = res.data.products;
      setProducts(allProducts);

      const categoryList = [...new Set(allProducts.map(item => item.category))];
      setCategories(categoryList);
      setActiveCategory(categoryList[0]);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Add to cart
  const handleAddToCart = (product) => {
    if (!token) {
      navigate('/login')
    }
    dispatch(addToCart({ productId: product.refId || product.ref_Id, quantity: 1 }));
    setToastMessage(`added to cart!`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Wishlist toggle
  const handleWishlistToggle = (product) => {
    // ✅ FIXED - ALWAYS USE refId
    const id = product.refId || product.ref_Id || product._id;
    const isInWishlist = wishlistIds.has(id);

    if (!isInWishlist) {
      dispatch(addToWishlist(id));
      setToastMessage(`Added to wishlist`);
    } else {
      dispatch(removeFromWishlist(id));
      setToastMessage(`Removed from wishlist`);
    }

    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const filteredProducts = products.filter(item => item.category === activeCategory);

  return (
    <div className="w-full py-16 bg-gradient-to-b from-white to-gray-50">
      <Toast message={toastMessage} show={showToast} />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Top Categories This Week</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover our most popular categories and find the perfect products for your needs
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-12">
          {categories.map((cat, i) => (
            <button
              key={i}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                activeCategory === cat
                  ? "bg-[#FDC700] text-gray-900 shadow-md"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid - Responsive 2/4 columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {filteredProducts.map((item) => {
            const id = item.refId || item.ref_Id || item._id;
            const isInWishlist = wishlistIds.has(id);

            return (
              <div
                key={item._id}
                className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col h-full"
                onMouseEnter={() => setHoveredProduct(item._id)}
                onMouseLeave={() => setHoveredProduct(null)}
              >
                {/* Product Image */}
                <div className="relative overflow-hidden h-40 sm:h-48 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                  <Link to={`/product/${id}`} className="w-full h-full flex items-center justify-center">
                    <img
                      src={item.images?.[0] || item.thumbnail}
                      alt={item.title}
                      className="w-full h-full object-contain p-3 sm:p-4 transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>

                  {/* Discount */}
                  {item.discountPrice && (
                    <div className="absolute top-2 left-2 bg-[#FDC700] text-gray-900 text-xs font-bold px-2 py-1 rounded-full shadow-md">
                      {Math.round(((item.price - item.discountPrice) / item.price) * 100)}% OFF
                    </div>
                  )}
                  {/* Quick View */}
                  {hoveredProduct === item._id && (
                    <button className="absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity duration-300">
                      <div className="bg-white p-2 rounded-full shadow-lg transform transition-transform duration-300 hover:scale-110">
                        <Link to={`/product/${id}`}>
                          <FaEye className="text-gray-800 text-lg" />
                        </Link>
                      </div>
                    </button>
                  )}
                </div>

                {/* Details */}
                <div className="p-3 sm:p-4 flex flex-col flex-grow">
                  <Link to={`/product/${id}`} className="flex-grow">
                    <h2 className="text-sm sm:text-base font-semibold text-gray-900 mb-1 group-hover:text-[#FDC700] transition-colors duration-300 line-clamp-2">
                      {item.title}
                    </h2>
                  </Link>

                  {/* Rating */}
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => {
                        if (i + 1 <= Math.floor(item.rating || 0)) return <FaStar key={i} className="text-xs" />;
                        if (i < (item.rating || 0)) return <FaStar key={i} className="text-xs" style={{ clipPath: "inset(0 50% 0 0)" }} />;
                        return <FaStar key={i} className="text-gray-300 text-xs" />;
                      })}
                    </div>
                    <span className="text-gray-500 text-xs ml-1">({item.reviewCount || 0})</span>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-1">
                      {item.discountPrice && <span className="line-through text-gray-400 text-xs">${item.price}</span>}
                      <span className="text-base sm:text-lg font-bold text-gray-900">${item.discountPrice || item.price}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-between gap-2">
                    {/* Add to Cart */}
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="flex-1 bg-gray-900 cursor-pointer hover:bg-gray-800 text-white py-2 px-2 rounded-lg font-medium transition-all duration-300 flex items-center justify-center text-xs shadow-md hover:shadow-lg"
                    >
                      <FaShoppingCart className="mr-1" />
                      <span>Add</span>
                    </button>

                    {/* Wishlist Button */}
                    <button
                      onClick={() => handleWishlistToggle(item)}
                      className={`p-2 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg ${
                        isInWishlist 
                          ? 'bg-red-50 hover:bg-red-100' 
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {isInWishlist ? (
                        <FaHeart className="text-red-600 text-base transition-colors duration-300" />
                      ) : (
                        <FaRegHeart className="text-gray-600 text-base transition-colors duration-300" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* View All Button */}
        <div className="text-center mt-16">
          <Link
            to="/product"
            className="inline-flex items-center px-8 py-4 bg-[#FDC700] hover:bg-[#F0B800] text-gray-900 font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <span>View All Products</span>
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default TopCategories;