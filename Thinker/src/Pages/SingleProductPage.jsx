import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { addToCart, addToWishlist, removeFromWishlist } from "../Store/AuthCart";
import Toast from "../Components/Toast";
import { FaHeart, FaMinus, FaPlus, FaShoppingCart, FaStar, FaRegStar, FaStarHalfAlt } from "react-icons/fa";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

const ProductPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    
    // Redux state
    const { token, wishlist } = useSelector((state) => state.auth);
    const { isLoading, error, message } = useSelector((state) => state.cart);
    
    // Local state
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("description");
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [wishlistLoading, setWishlistLoading] = useState(false);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewMsg, setReviewMsg] = useState("");
    
    // Fetch product data
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setFetchError(null);

                const response = await axios.get(
                    `${API_BASE_URL}/ecomerce.com/v1/product/find-product/${id}`
                );

                if (response.data && response.data.product) {
                    setProduct(response.data.product);
                } else {
                    setFetchError("Product data not found in response");
                }
            } catch (err) {
                console.error("Error fetching product:", err);
                setFetchError("Failed to load product. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // Sync wishlist state
    useEffect(() => {
        if (product && wishlist) {
            const isInWishlist = wishlist.some(item => 
                item === product.ref_Id || item.productId === product.ref_Id
            );
            setIsWishlisted(isInWishlist);
        } else {
            setIsWishlisted(false);
        }
    }, [product, wishlist]);

    // Quantity handlers
    const handleQuantityChange = (e) => {
        const value = parseInt(e.target.value);
        if (product && value > 0 && value <= product.stock) {
            setQuantity(value);
        }
    };

    const increaseQuantity = () => {
        if (product && quantity < product.stock) {
            setQuantity(quantity + 1);
        }
    };

    const decreaseQuantity = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    };

    // Add to cart
    const handleAddToCart = async () => {
        if (!token) {
            navigate('/login');
            return;
        }

        if (product.stock === 0) {
            setToastMessage("This product is out of stock");
            setShowToast(true);
            setTimeout(() => setShowToast(false), 2500);
            return;
        }

        const cartItem = {
            productId: product.ref_Id,
            quantity: quantity,
        };

        await dispatch(addToCart(cartItem));
        
        setToastMessage("Item Added to Cart!");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 2500);
    };

    // Toggle wishlist
    const handleToggleWishlist = async () => {
        if (!token) {
            navigate('/login');
            return;
        }

        if (wishlistLoading) return;

        try {
            setWishlistLoading(true);

            if (isWishlisted) {
                navigate('/wishlist');
            } else {
                await dispatch(addToWishlist(product.ref_Id));
                setIsWishlisted(true);
                setToastMessage("Added to Wishlist ❤️");
                setShowToast(true);
                setTimeout(() => setShowToast(false), 2500);
            }
        } catch (err) {
            if (err.response && err.response.status === 400 && 
                err.response.data.message === "Product already in wishlist") {
                setIsWishlisted(true);
                setToastMessage("Already in Wishlist! 🚨");
                setShowToast(true);
                setTimeout(() => setShowToast(false), 2500);
            } else {
                setToastMessage("Failed to update Wishlist");
                setShowToast(true);
                setTimeout(() => setShowToast(false), 2500);
            }
        } finally {
            setWishlistLoading(false);
        }
    };

    // Submit review - UPDATED to match backend requirements
    const handleSubmitReview = async (e) => {
        e.preventDefault();

        if (!token) {
            setToastMessage("You must be logged in to submit a review.");
            setShowToast(true);
            setTimeout(() => setShowToast(false), 2500);
            navigate('/login');
            return;
        }

        if (!reviewRating || reviewRating < 1 || reviewRating > 5) {
            setToastMessage("Please provide a rating between 1 and 5.");
            setShowToast(true);
            setTimeout(() => setShowToast(false), 2500);
            return;
        }

        if (!reviewMsg) {
            setToastMessage("Review message sen t succesfully");
            setShowToast(true);
            setTimeout(() => setShowToast(false), 2500);
            return;
        }

        try {
            // Use the correct API endpoint and payload structure
            await axios.post(
                `${API_BASE_URL}/ecomerce.com/v1/product/rating-product`,
                {
                    ref_Id: product.ref_Id, // Use product ref_Id instead of _id
                    rating: reviewRating,
                    msg: reviewMsg // Use "msg" instead of "comment"
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            setToastMessage("Review submitted!");
            setShowToast(true);
            setTimeout(() => setShowToast(false), 2500);

            // Reset form
            setReviewRating(0);
            setReviewMsg("");

            // Refresh product data to show new rating
            const refreshed = await axios.get(
                `${API_BASE_URL}/ecomerce.com/v1/product/find-product/${id}`
            );
            
            if (refreshed.data && refreshed.data.product) {
                setProduct(refreshed.data.product);
            }
        } catch (err) {
            console.error(err);
            setToastMessage(`Review failed: ${err.response?.data?.message || 'Server error'}`);
            setShowToast(true);
            setTimeout(() => setShowToast(false), 2500);
        }
    };

    // Star rendering utility
    const renderStars = (rating) => {
        const stars = [];
        const full = Math.floor(rating);
        const half = rating % 1 >= 0.5;

        for (let i = 0; i < full; i++)
            stars.push(<FaStar key={i} className="text-[#FDC700]" />);

        if (half)
            stars.push(<FaStarHalfAlt key="half" className="text-[#FDC700]" />);

        const empty = 5 - stars.length;
        for (let i = 0; i < empty; i++)
            stars.push(<FaRegStar key={`e${i}`} className="text-[#FDC700]" />);

        return stars;
    };

    // Loading state
    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#FDC700] mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Loading product details...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (fetchError) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h3>
                    <p className="text-gray-600 mb-6">{fetchError}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-3 bg-[#FDC700] text-white font-medium rounded-lg hover:bg-[#e6b500] transition-colors duration-300 shadow-md"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    // Product not found
    if (!product) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Product Not Found</h3>
                    <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-3 bg-[#FDC700] text-white font-medium rounded-lg hover:bg-[#e6b500] transition-colors duration-300 shadow-md"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    // Main product UI
    return (
        <div className="bg-gradient-to-b from-gray-50 to-white min-h-screen">
            {/* Toast Notification */}
            {showToast && (
                <div className="fixed top-4 right-4 z-50 animate-fade-in-down">
                    <div className="bg-white shadow-xl rounded-lg p-4 flex items-center border-l-4 border-[#FDC700]">
                        <div className="flex-shrink-0">
                            <svg className="h-6 w-6 text-[#FDC700]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900">{toastMessage}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Breadcrumb Navigation */}
            <div className="container mx-auto px-4 py-6">
                <nav className="flex items-center text-sm text-gray-500">
                    <button 
                        onClick={() => navigate('/')} 
                        className="hover:text-[#FDC700] transition-colors duration-200"
                    >
                        Home
                    </button>
                    <span className="mx-2">/</span>
                    <button 
                        onClick={() => navigate(`/product`)} 
                        className="hover:text-[#FDC700] transition-colors duration-200"
                    >
                        Products
                    </button>
                    <span className="mx-2">/</span>
                    <span className="text-gray-900 font-medium truncate max-w-xs md:max-w-md">
                        {product.title}
                    </span>
                </nav>
            </div>

            <div className="container mx-auto px-4 pb-16">
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="md:flex">
                        {/* Images Section */}
                        <div className="md:w-1/2 p-4 md:p-8">
                            <div className="mb-4 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                                <img
                                    src={
                                        product.images?.[selectedImageIndex] ||
                                        `https://picsum.photos/seed/${product._id}/600/500`
                                    }
                                    alt={product.name}
                                    className="w-full h-80 md:h-96 object-contain bg-gray-50"
                                />
                            </div>

                            {/* Thumbnails */}
                            {product.images?.length > 1 && (
                                <div className="flex space-x-3 overflow-x-auto pb-2 px-1">
                                    {product.images.map((img, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setSelectedImageIndex(i)}
                                            className={`flex-shrink-0 w-20 h-20 border-2 rounded-lg overflow-hidden transition-all duration-200 ${
                                                selectedImageIndex === i
                                                    ? "border-[#FDC700] shadow-md"
                                                    : "border-gray-300 hover:border-gray-400"
                                            }`}
                                        >
                                            <img src={img} className="w-full h-full object-cover" alt={`Product image ${i+1}`} />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product Details Section */}
                        <div className="md:w-1/2 p-6 md:p-8">
                            <div className="mb-4">
                                <span className="inline-block bg-[#FDC700]/10 text-[#FDC700] text-xs px-3 py-1 rounded-full font-medium">
                                    {product.category}
                                </span>
                            </div>

                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                                {product.title}
                            </h1>

                            <h2 className="text-lg md:text-xl text-gray-700 mb-4">{product.name}</h2>

                            <div className="flex items-center mb-4">
                                <div className="flex items-center">
                                    {renderStars(product.averageRating)}
                                </div>
                                <span className="ml-2 text-gray-600 text-sm">
                                    {product.ratingCount
                                        ? `${product.averageRating.toFixed(1)} (${product.ratingCount} reviews)`
                                        : "No reviews yet"}
                                </span>
                            </div>

                            <div className="mb-6">
                                <div className="flex items-baseline">
                                    <span className="text-3xl font-bold text-[#FDC700]">${product.price}</span>
                                    {product.discountPrice && (
                                        <span className="ml-3 text-lg text-gray-500 line-through">${product.discountPrice}</span>
                                    )}
                                </div>
                            </div>

                            <p className="text-gray-700 mb-6 leading-relaxed">{product.description}</p>

                            {/* Quantity Selector */}
                            <div className="flex items-center mb-6">
                                <div className="flex border rounded-lg overflow-hidden shadow-sm">
                                    <button
                                        onClick={decreaseQuantity}
                                        disabled={quantity <= 1}
                                        className="px-4 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                    >
                                        <FaMinus className="text-xs" />
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        max={product.stock}
                                        value={quantity}
                                        onChange={handleQuantityChange}
                                        className="w-16 text-center border-t border-b border-gray-200 py-2 focus:outline-none"
                                    />
                                    <button
                                        onClick={increaseQuantity}
                                        disabled={quantity >= product.stock}
                                        className="px-4 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                    >
                                        <FaPlus className="text-xs" />
                                    </button>
                                </div>

                                <span className={`ml-4 font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {product.stock > 0
                                        ? `${product.stock} in stock`
                                        : "Out of Stock"}
                                </span>
                            </div>

                            {/* Status Messages */}
                            {error && (
                                <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg border border-red-200">
                                    {error}
                                </div>
                            )}
                            
                            {message && (
                                <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg border border-green-200">
                                    {message}
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-4 mb-8">
                                <button
                                    onClick={handleAddToCart}
                                    disabled={product.stock === 0 || isLoading}
                                    className={`flex-1 py-3 px-6 rounded-xl font-medium flex items-center justify-center transition-all duration-300 ${
                                        product.stock === 0 || isLoading
                                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                                            : 'bg-[#FDC700] text-white hover:bg-[#e6b500] shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
                                    }`}
                                >
                                    {isLoading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Adding...
                                        </>
                                    ) : (
                                        <>
                                            <FaShoppingCart className="mr-2" />
                                            Add to Cart
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={handleToggleWishlist}
                                    disabled={wishlistLoading}
                                    className={`py-3 px-6 rounded-xl font-medium flex items-center justify-center transition-all duration-300 ${
                                        isWishlisted 
                                            ? 'bg-white border-2 border-[#FDC700] text-[#FDC700] shadow-sm hover:shadow-md' 
                                            : 'bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 shadow-sm hover:shadow-md'
                                    } ${wishlistLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                                >
                                    {wishlistLoading ? (
                                        <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : (
                                        <FaHeart className={`mr-2 ${isWishlisted ? 'text-[#FDC700]' : 'text-gray-400'}`} />
                                    )}
                                    {isWishlisted ? 'Go to Wishlist' : 'Add to Wishlist'}
                                </button>
                            </div>

                            {/* Product Info */}
                            <div className="grid grid-cols-2 gap-4 text-sm border-t pt-6">
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-gray-500 text-xs">Product ID</p>
                                    <p className="font-medium text-gray-900 truncate">{product._id}</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-gray-500 text-xs">Reference ID</p>
                                    <p className="font-medium text-gray-900 truncate">{product.ref_Id}</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-gray-500 text-xs">Seller</p>
                                    <p className="font-medium text-gray-900 truncate">{product.seller}</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-gray-500 text-xs">Added on</p>
                                    <p className="font-medium text-gray-900">{new Date(product.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabs Section */}
                    <div className="border-t">
                        <div className="flex border-b overflow-x-auto">
                            {["description", "specifications", "reviews"].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-6 py-4 font-medium text-sm md:text-base whitespace-nowrap transition-colors duration-200 ${
                                        activeTab === tab
                                            ? "border-b-2 border-[#FDC700] text-[#FDC700]"
                                            : "text-gray-600 hover:text-gray-900"
                                    }`}
                                >
                                    {tab === "reviews"
                                        ? `Reviews (${product.ratingCount || 0})`
                                        : tab.charAt(0).toUpperCase() + tab.slice(1)}
                                </button>
                            ))}
                        </div>

                        <div className="p-6">
                            {activeTab === "description" && (
                                <div className="animate-fade-in">
                                    <h3 className="text-xl font-bold mb-4 text-gray-900">Product Description</h3>
                                    <div className="prose max-w-none text-gray-700">
                                        <p>{product.description}</p>
                                    </div>
                                </div>
                            )}

                            {activeTab === "reviews" && (
                                <div className="animate-fade-in">
                                    <h3 className="text-xl font-bold mb-6 text-gray-900">Customer Reviews</h3>

                                    {product.ratings?.length ? (
                                        <div className="space-y-6">
                                            {product.ratings.map((r, i) => (
                                                <div
                                                    key={i}
                                                    className="border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow duration-200"
                                                >
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div className="flex items-center">
                                                           
                                                            <div>
                                                                <h4 className="font-bold text-gray-900">{r.user.name || "Anonymous"}</h4>
                                                                <div className="flex items-center mt-1">
                                                                    {renderStars(r.rating)}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        
                                                    </div>
                                                    <p className="text-gray-700 pl-13">{r.msg}</p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-10 bg-gray-50 rounded-xl">
                                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                                                </svg>
                                            </div>
                                            <p className="text-gray-600">No reviews yet. Be the first to review this product!</p>
                                        </div>
                                    )}

                                    {/* Review Form - UPDATED to match backend requirements */}
                                    {token ? (
                                        <div className="mt-10 border-t pt-8 animate-fade-in">
                                            <h4 className="text-lg font-bold mb-6 text-gray-900">Write a Review</h4>
                                            <form onSubmit={handleSubmitReview} className="bg-gray-50 p-6 rounded-xl">
                                                <div className="mb-6">
                                                    <label className="block font-medium mb-3 text-gray-900">Rating</label>
                                                    <div className="flex space-x-2">
                                                        {[1, 2, 3, 4, 5].map((v) => (
                                                            <label key={v} className="cursor-pointer">
                                                                <input
                                                                    type="radio"
                                                                    name="rating"
                                                                    value={v}
                                                                    checked={reviewRating === v}
                                                                    onChange={() => setReviewRating(v)}
                                                                    className="hidden peer"
                                                                />
                                                                <FaStar className={`text-2xl ${reviewRating >= v ? 'text-[#FDC700]' : 'text-gray-300'} peer-checked:text-[#FDC700] hover:text-[#FDC700] transition-colors duration-200`} />
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="mb-6">
                                                    <label htmlFor="msg" className="block font-medium mb-3 text-gray-900">
                                                        Review Message (exactly 4 characters)
                                                    </label>
                                                    <input
                                                        type="text"
                                                        id="msg"
                                                        name="msg"
                                                        value={reviewMsg}
                                                        onChange={(e) => setReviewMsg(e.target.value)}
                                                       
                                                        minLength={4}
                                                        className="w-full border border-gray-300 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all duration-200"
                                                        placeholder="4 chars"
                                                        required
                                                    />
                                                    <p className="text-xs text-gray-500 mt-1">Please enter exactly 4 characters</p>
                                                </div>

                                                <button
                                                    type="submit"
                                                    className="px-6 py-3 bg-[#FDC700] text-white font-medium rounded-lg hover:bg-[#e6b500] transition-colors duration-300 shadow-md hover:shadow-lg"
                                                >
                                                    Submit Review
                                                </button>
                                            </form>
                                        </div>
                                    ) : (
                                        <div className="mt-8 bg-[#FDC700]/10 border border-[#FDC700]/30 rounded-xl p-6 text-center animate-fade-in">
                                            <p className="text-[#FDC700] font-medium">Please log in to submit a review.</p>
                                            <button 
                                                onClick={() => navigate('/login')}
                                                className="mt-3 px-4 py-2 bg-[#FDC700] text-white rounded-lg hover:bg-[#e6b500] transition-colors duration-300 text-sm font-medium"
                                            >
                                                Login Now
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "specifications" && (
                                <div className="animate-fade-in">
                                    <h3 className="text-xl font-bold mb-6 text-gray-900">Product Specifications</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="border border-gray-200 rounded-xl p-5 shadow-sm">
                                            <h4 className="font-bold text-gray-900 mb-4 pb-2 border-b">General</h4>
                                            <ul className="space-y-3">
                                                <li className="flex justify-between">
                                                    <span className="text-gray-500">Brand:</span>
                                                    <span className="font-medium text-gray-900">Awesome Brand</span>
                                                </li>
                                                <li className="flex justify-between">
                                                    <span className="text-gray-500">Model:</span>
                                                    <span className="font-medium text-gray-900">AP-2023</span>
                                                </li>
                                                <li className="flex justify-between">
                                                    <span className="text-gray-500">Category:</span>
                                                    <span className="font-medium text-gray-900">{product.category}</span>
                                                </li>
                                                <li className="flex justify-between">
                                                    <span className="text-gray-500">Release Date:</span>
                                                    <span className="font-medium text-gray-900">{new Date(product.createdAt).toLocaleDateString()}</span>
                                                </li>
                                            </ul>
                                        </div>
                                        <div className="border border-gray-200 rounded-xl p-5 shadow-sm">
                                            <h4 className="font-bold text-gray-900 mb-4 pb-2 border-b">Inventory</h4>
                                            <ul className="space-y-3">
                                                <li className="flex justify-between">
                                                    <span className="text-gray-500">Stock:</span>
                                                    <span className="font-medium text-gray-900">{product.stock} units</span>
                                                </li>
                                                <li className="flex justify-between">
                                                    <span className="text-gray-500">Weight:</span>
                                                    <span className="font-medium text-gray-900">1.5 kg (Example)</span>
                                                </li>
                                                <li className="flex justify-between">
                                                    <span className="text-gray-500">Shipping:</span>
                                                    <span className="font-medium text-gray-900">Worldwide</span>
                                                </li>
                                                <li className="flex justify-between">
                                                    <span className="text-gray-500">Tax Status:</span>
                                                    <span className="font-medium text-gray-900">Taxable</span>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductPage;