// src/Pages/WishlistPage.js
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { 
    fetchWishList, 
    removeFromWishlist, 
    clearWishlist
} from "../Store/AuthCart";
import Toast from "../Components/Toast";
import { FaThList, FaTrashAlt, FaHeart, FaShoppingCart } from "react-icons/fa";

const WishlistPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const wishlist = useSelector(state => state.cart.wishlist);
    const wishlistLoading = useSelector(state => state.cart.wishlistLoading);
    const wishlistError = useSelector(state => state.cart.wishlistError);
    const wishlistMessage = useSelector(state => state.cart.wishlistMessage);
    const token = useSelector(state => state.auth.token);

    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    // Fetch wishlist on component mount
    useEffect(() => {
        if (token) {
            dispatch(fetchWishList());
        }
        else{
            navigate('/login')
        }
    }, [dispatch, token]);

    // Show toast when there's a message
    useEffect(() => {
        if (wishlistMessage) {
            setToastMessage(wishlistMessage);
            setShowToast(true);
            const timer = setTimeout(() => setShowToast(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [wishlistMessage]);

    // Handle removing an item from wishlist
    const handleRemoveFromWishlist = (productId) => {
        dispatch(removeFromWishlist(productId));
    };

    // Handle clearing the entire wishlist
    const handleClearWishlist = () => {
        if (window.confirm("Are you sure you want to clear your entire wishlist?")) {
            dispatch(clearWishlist());
        }
    };

    if (wishlistLoading && wishlist.length === 0) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FDC700]"></div>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            <div className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {/* Header Section */}
                    <div className="bg-gradient-to-r from-[#FDC700] to-[#F9D342] p-6 text-white">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold mb-2">My Wishlist</h1>
                                <p className="text-white opacity-90">
                                    {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved
                                </p>
                            </div>
                            {wishlist.length > 0 && (
                                <button
                                    onClick={handleClearWishlist}
                                    className="px-4 py-2 bg-white/20 cursor-pointer hover:bg-white/30 backdrop-blur-sm text-white rounded-lg transition-all duration-300 flex items-center"
                                >
                                    <FaTrashAlt className="mr-2" />
                                    Clear All
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="p-6">
                        {wishlistError && (
                            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
                                <div className="flex items-center">
                                    <i className="fas fa-exclamation-circle mr-2"></i>
                                    {wishlistError}
                                </div>
                            </div>
                        )}

                        {wishlist.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="flex justify-center mb-6">
                                    <div className="bg-gray-100 rounded-full p-6">
                                        <FaHeart className="text-gray-400 text-6xl" />
                                    </div>
                                </div>
                                <h2 className="text-2xl font-semibold text-gray-700 mb-3">Your wishlist is empty</h2>
                                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                                    Add items to your wishlist to keep track of products you like and want to buy later.
                                </p>
                                <Link
                                    to="/"
                                    className="inline-block px-8 py-3 bg-gradient-to-r from-[#FDC700] to-[#F9D342] text-white font-medium rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
                                >
                                    Start Shopping
                                </Link>
                            </div>  
                        ) : (
                            // Updated grid layout: 2 columns on mobile, 4 columns on larger screens
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                                {wishlist.map((item) => (
                                    <div 
                                        key={item.ProductId._id} 
                                        className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                                    >
                                        {/* Product Image */}
                                        <div className="relative bg-gray-50 p-3 flex justify-center items-center h-48 overflow-hidden">
                                            <img
                                                src={item.ProductId.images?.[0] || `https://picsum.photos/seed/${item.ProductId._id}/300/200`}
                                                alt={item.ProductId.name}
                                                className="max-h-full max-w-full object-contain transition-transform duration-500 hover:scale-105"
                                            />
                                            <div className="absolute top-2 right-2">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    item.ProductId.stock > 0 
                                                        ? 'bg-green-100 text-green-800' 
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                    {item.ProductId.stock > 0 ? 'In Stock' : 'Out of Stock'}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        {/* Product Details */}
                                        <div className="p-4">
                                            <div className="mb-2">
                                                <span className="text-xs font-semibold text-[#FDC700] uppercase tracking-wider">
                                                    {item.ProductId.category}
                                                </span>
                                            </div>
                                            <h3 className="text-base font-bold text-gray-800 mb-1 line-clamp-1">
                                                {item.ProductId.title}
                                            </h3>
                                            <p className="text-gray-600 text-xs mb-3 line-clamp-2">
                                                {item.ProductId.name}
                                            </p>
                                            
                                            <div className="flex justify-between items-center mb-4">
                                                <span className="text-lg font-bold text-[#FDC700]">
                                                    ${item.ProductId.price}
                                                </span>
                                                <div className="flex items-center">
                                                    <i className="fas fa-star text-[#FDC700] text-xs"></i>
                                                    <span className="text-xs text-gray-600 ml-1">
                                                        {item.ProductId.averageRating || '0.0'}
                                                    </span>
                                                </div>
                                            </div>
                                            
                                            {/* Action Buttons */}
                                            <div className="flex space-x-2">
                                                <Link
                                                    to={`/product/${item.ProductId.ref_Id}`}
                                                    className="flex-1 py-2 bg-gradient-to-r from-[#FDC700] to-[#F9D342] text-white text-center text-sm font-medium rounded-lg hover:shadow-md transition-all duration-300"
                                                >
                                                    View
                                                </Link>
                                                <button
                                                    onClick={() => handleRemoveFromWishlist(item.ProductId.ref_Id)}
                                                    className="w-10 h-10 flex items-center cursor-pointer justify-center bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                                                    title="Remove from wishlist"
                                                >
                                                   <FaTrashAlt className="text-sm"/>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Toast message={toastMessage} show={showToast} />
        </div>
    );
};

export default WishlistPage;