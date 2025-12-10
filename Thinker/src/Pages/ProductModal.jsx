// src/Pages/ProductModal.jsx
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCart } from '../Store/AuthCart'; // Updated import path

const ProductModal = ({ product, onClose }) => {
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [quantity, setQuantity] = useState(1);
  
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);
  const { isLoading, error, message } = useSelector((state) => state.cart);

  // Function to get a valid image URL
  const getImageUrl = (image) => {
    if (!image) return '/placeholder-image.jpg';
    
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }
    
    return `http://localhost:3000/${image}`;
  };

  // Handle image loading errors
  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = '/placeholder-image.jpg';
  };

  // Safely get product properties with fallbacks
  const productName = product.name || product.title || 'Unnamed Product';
  const productPrice = typeof product.price === 'number' ? product.price : 0;
  const productStock = typeof product.stock === 'number' ? product.stock : 0;
  const productDescription = product.description || 'No description available.';
  const productId = product.ref_Id || product.id || product._id || '';

  // Handle quantity changes
  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value > 0 && value <= productStock) {
      setQuantity(value);
    }
  };

  const increaseQuantity = () => {
    if (quantity < productStock) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  // Add to cart handler
  const handleAddToCart = async () => {
    if (!token) {
      // Redirect to login
      onClose();
      navigate('/login');
      return;
    }

    if (!productId) {
      return;
    }

    setIsAddingToCart(true);
    
    const result = await dispatch(addToCart({ productId, quantity }));
    
    if (result.meta.requestStatus === 'fulfilled') {
      // Redirect to cart after successful addition
      setTimeout(() => {
        onClose();
        navigate('/cart');
      }, 1500);
    }
    
    setIsAddingToCart(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-2xl font-bold text-gray-800">{productName}</h2>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              &times;
            </button>
          </div>
          
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/2 flex items-center justify-center bg-gray-100 rounded-lg p-4">
              <img 
                src={getImageUrl(
                  product.image || 
                  product.imageUrl || 
                  (product.images && product.images[0]) || 
                  (product.images && product.images.url) ||
                  '/placeholder-image.jpg'
                )}  
                alt={productName} 
                className="max-h-80 object-contain"
                onError={handleImageError}
              />
            </div>
            
            <div className="md:w-1/2">
              <p className="text-3xl font-bold text-indigo-600 mb-4">
                {productPrice > 0 ? `₹${productPrice.toFixed(2)}` : 'Price not available'}
              </p>
              
              <div className="mb-6">
                {productStock > 0 ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    ✓ In Stock ({productStock} available)
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                    ✗ Out of Stock
                  </span>
                )}
              </div>
              
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Description</h3>
                <p className="text-gray-600">{productDescription}</p>
              </div>
              
              {/* Quantity Selector */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Quantity</h3>
                <div className="flex items-center">
                  <button 
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    className="px-3 py-2 bg-gray-200 rounded-l-lg disabled:opacity-50"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={productStock}
                    value={quantity}
                    onChange={handleQuantityChange}
                    className="w-16 text-center border-t border-b border-gray-200 py-2"
                  />
                  <button 
                    onClick={increaseQuantity}
                    disabled={quantity >= productStock}
                    className="px-3 py-2 bg-gray-200 rounded-r-lg disabled:opacity-50"
                  >
                    +
                  </button>
                  <span className="ml-4 text-gray-600">
                    Total: ₹{(productPrice * quantity).toFixed(2)}
                  </span>
                </div>
              </div>
              
              {/* Cart Status Messages */}
              {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
                  {error}
                </div>
              )}
              
              {message && (
                <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg">
                  {message}
                </div>
              )}
              
              <button 
                onClick={handleAddToCart}
                disabled={productStock <= 0 || isAddingToCart || isLoading}
                className={`w-full py-3 px-6 rounded-lg font-medium text-white ${
                  productStock > 0 
                    ? 'bg-indigo-600 hover:bg-indigo-700' 
                    : 'bg-gray-400 cursor-not-allowed'
                } transition-colors duration-300 flex items-center justify-center`}
              >
                {(isAddingToCart || isLoading) ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Adding...
                  </>
                ) : productStock > 0 ? 'Add to Cart' : 'Out of Stock'}
              </button>
              
              {!token && (
                <div className="mt-4 text-center">
                  <p className="text-gray-600 mb-2">Please login to add products to cart</p>
                  <button 
                    onClick={() => {
                      onClose();
                      navigate('/login');
                    }}
                    className="text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    Login Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;