// src/Pages/CartPage.jsx
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { RiShoppingCartLine, RiDeleteBinLine, RiArrowLeftLine, RiAddLine, RiSubtractLine, RiArrowRightLine, RiEditLine, RiCloseLine, RiCheckLine } from 'react-icons/ri';
import axios from 'axios';
import { 
  fetchCart, 
  updateCartItem, 
  addToCart, 
  reduceCartItem, 
  removeFromCart, 
  clearCart, 
  clearCartMessage, 
  clearCartError 
} from '../Store/AuthCart';

const CartPage = () => {
  const [updating, setUpdating] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('cart'); // cart, address, payment
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [errors, setErrors] = useState({});
  const [savedAddress, setSavedAddress] = useState(null);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [debugInfo, setDebugInfo] = useState({});
  const [addressSaved, setAddressSaved] = useState(false); // Track if address has been saved
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);
  const { cartItems, isLoading, error, message, cartCount, cartTotal } = useSelector((state) => state.cart);

  useEffect(() => {
    if (token) {
      dispatch(fetchCart());
      fetchSavedAddress();
    }
  }, [token, dispatch]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        dispatch(clearCartMessage());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, dispatch]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearCartError());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  // Create Axios instance with default config
  const api = axios.create({
    baseURL: 'http://localhost:3000/ecomerce.com/v1',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  // Fetch saved address using Axios
  const fetchSavedAddress = async () => {
    try {
      const response = await api.get('/cart/address');
      
      if (response.data.address) {
        const fetchedAddress = response.data.address;
        // Backend returns address in camelCase format
        setSavedAddress(fetchedAddress);
        // Pre-fill address form with saved address
        setAddress(fetchedAddress);
        setAddressSaved(true); // Mark address as saved
      }
    } catch (error) {
      console.error('Error fetching address:', error);
      if (error.response) {
        setErrors({ general: error.response.data.message || 'Failed to fetch saved address' });
      } else if (error.request) {
        setErrors({ general: 'Network error. Please check your connection.' });
      } else {
        setErrors({ general: 'Failed to fetch saved address' });
      }
    }
  };

  // Save address using Axios
  const saveAddress = async () => {
    try {
      
      // Backend expects address in PascalCase format for saving
      const addressPayload = {
        FullName: address.fullName,
        PhoneNumber: address.phone,
        AddressLine1: address.addressLine1,
        AddressLine2: address.addressLine2,
        City: address.city,
        State: address.state,
        PostalCode: address.postalCode,
        Country: address.country
      };
      const response = await api.post('/cart/address', addressPayload);
      
      if (response.status === 200) {
        // Update both savedAddress and address state
        setSavedAddress(address);
        setAddressSaved(true); // Mark address as saved
        return true;
      } else {
        setErrors({ general: response.data.message || 'Failed to save address' });
        return false;
      }
    } catch (error) {
      console.error('Error saving address:', error);
      if (error.response) {
        setErrors({ general: error.response.data.message || 'Failed to save address' });
      } else if (error.request) {
        setErrors({ general: 'Network error. Please check your connection.' });
      } else {
        setErrors({ general: 'Failed to save address' });
      }
      return false;
    }
  };

  // Helper function to get product price (considering discount)
  const getProductPrice = (product) => {
    if (!product) return 0;
    
    // Use discount price if it's available and lower than the regular price
    if (product.discountPrice && product.discountPrice < product.price) {
      return product.discountPrice;
    }
    
    return product.price || 0;
  };

  // Place order using Axios - FIXED ENDPOINT
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    
    // Check if token exists
    if (!token) {
      setErrors({ general: 'Authentication token missing. Please login again.' });
      return;
    }
    
    // Check if cart is empty
    if (cartItems.length === 0) {
      setErrors({ general: 'Your cart is empty' });
      return;
    }
    
    // Use savedAddress if available and has been saved, otherwise use current address state
    const orderAddress = savedAddress && addressSaved ? savedAddress : address;
    
    // Validate that all required address fields are filled
    const requiredAddressFields = ['fullName', 'phone', 'addressLine1', 'addressLine2', 'city', 'state', 'postalCode', 'country'];
    const missingFields = requiredAddressFields.filter(field => !orderAddress[field] || orderAddress[field].trim() === '');
    
    if (missingFields.length > 0) {
      const newErrors = {};
      missingFields.forEach(field => {
        newErrors[field] = `${field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')} is required`;
      });
      setErrors({
        ...newErrors,
        general: `Please fill in all required address fields: ${missingFields.join(', ')}`
      });
      setCheckoutStep('address');
      setIsEditingAddress(true);
      return;
    }
    
    setPlacingOrder(true);
    setDebugInfo({});
    
    try {
     
      
      // Calculate total price using discount prices if available
      let calculatedTotal = 0;
      const orderItems = cartItems.map(item => {
        const product = item.product;
        const price = getProductPrice(product);
        calculatedTotal += price * item.quantity;
        return {
          productId: product._id,
          quantity: item.quantity
        };
      });
      
      // Prepare shipping address in the format backend expects (camelCase)
      const shippingAddress = {
        fullName: orderAddress.fullName,
        phone: orderAddress.phone,
        addressLine1: orderAddress.addressLine1,
        addressLine2: orderAddress.addressLine2,
        city: orderAddress.city,
        state: orderAddress.state,
        postalCode: orderAddress.postalCode,
        country: orderAddress.country
      };
      
      // Prepare order data to match backend expectations
      const orderData = {
        items: orderItems,
        shippingAddress: shippingAddress,
        paymentMethod: paymentMethod,
        totalPrice: calculatedTotal
      };
      
      
      // Update debug info with CORRECT ENDPOINT
      setDebugInfo({
        endpoint: 'http://localhost:3000/ecomerce.com/v1/order/create-order',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: orderData
      });
      
      // FIXED: Use the correct endpoint without the hyphen
      const response = await api.post('/order/create-order', orderData);
      
     
      
      if (response.status === 200 || response.status === 201) {
        // Clear cart after successful order
        await dispatch(clearCart());
        
        // Reset checkout state
        setCheckoutStep('cart');
        setIsEditingAddress(false);
        setAddressSaved(false); // Reset address saved flag
        
        // Show success message
        navigate("/order-success")
        
        // Redirect to order confirmation page
        // navigate('/order-confirmation');
      } else {
        // Handle specific error messages from backend
        if (response.data.message) {
          setErrors({ general: response.data.message });
        } else if (response.data.error) {
          setErrors({ general: response.data.error });
        } else {
          setErrors({ general: 'Failed to place order. Please try again.' });
        }
      }
    } catch (error) {
      console.error('Error placing order:', error);
      
      // Check if it's a network error
      if (error.response) {
        // Server responded with error status
        if (error.response.data.message) {
          setErrors({ general: error.response.data.message });
        } else if (error.response.data.error) {
          setErrors({ general: error.response.data.error });
        } else {
          setErrors({ general: `Server error: ${error.response.status}` });
        }
      } else if (error.request) {
        // Request was made but no response received
        setErrors({ general: 'Network error. Please check your connection and try again.' });
      } else {
        // Something happened in setting up the request
        setErrors({ general: `Error: ${error.message}` });
      }
      
      setDebugInfo(prev => ({
        ...prev,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
          response: error.response ? error.response.data : null
        }
      }));
    } finally {
      setPlacingOrder(false);
    }
  };

  // Image handling functions (unchanged)
  const getImageUrl = (image) => {
    if (!image) return '/placeholder-image.jpg';
    
    if (typeof image === 'string') {
      if (image.startsWith('http://') || image.startsWith('https://')) {
        return image;
      }
      return `http://localhost:3000/${image}`;
    }
    
    if (image.url) {
      return image.url.startsWith('http://') || image.url.startsWith('https://') 
        ? image.url 
        : `http://localhost:3000/${image.url}`;
    }
    
    return '/placeholder-image.jpg';
  };

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = '/placeholder-image.jpg';
  };

  const getProductImage = (product) => {
    if (!product) return '/placeholder-image.jpg';
    
    if (product.image) {
      return getImageUrl(product.image);
    }
    
    if (product.imageUrl) {
      return getImageUrl(product.imageUrl);
    }
    
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      if (typeof product.images[0] === 'string') {
        return getImageUrl(product.images[0]);
      }
      if (product.images[0].url) {
        return getImageUrl(product.images[0].url);
      }
    }
    
    return '/placeholder-image.jpg';
  };

  // Cart functions (unchanged)
  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    
    setUpdating(true);
    await dispatch(updateCartItem({ productId, quantity: newQuantity }));
    setUpdating(false);
  };

  const handleIncreaseQuantity = async (productId) => {
    setUpdating(true);
    await dispatch(updateCartItem({ 
      productId, 
      quantity: cartItems.find(item => 
        (item.product.ref_Id || item.product._id) === productId
      )?.quantity + 1 || 1
    }));
    setUpdating(false);
  };

  const handleReduceFromCart = async (productId) => {
    setUpdating(true);
    await dispatch(reduceCartItem(productId));
    setUpdating(false);
  };

  const handleRemoveItem = async (productId) => {
    setUpdating(true);
    await dispatch(removeFromCart(productId));
    setUpdating(false);
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      setUpdating(true);
      await dispatch(clearCart());
      setUpdating(false);
    }
  };

  // Checkout functions
  const handleCheckoutClick = () => {
    if (cartItems.length === 0) {
      setErrors({ general: 'Your cart is empty' });
      return;
    }
    setCheckoutStep('address');
  };

  const handleBackToCart = () => {
    setCheckoutStep('cart');
    setErrors({});
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    // Mark address as not saved when user makes changes
    if (addressSaved) {
      setAddressSaved(false);
    }
  };

  // Helper function to render field errors
  const renderFieldError = (fieldName) => {
    if (!errors[fieldName]) return null;
    
    return (
      <p className="mt-1 text-sm text-red-600 font-medium">
        {errors[fieldName]}
      </p>
    );
  };

  // Updated validateAddress function to be more thorough
  const validateAddress = () => {
    const newErrors = {};
    const requiredAddressFields = ['fullName', 'phone', 'addressLine1', 'addressLine2', 'city', 'state', 'postalCode', 'country'];
    
    for (const field of requiredAddressFields) {
      // Check if field is empty or only whitespace
      if (!address[field] || address[field].trim() === '') {
        // Format field name for display (e.g., "addressLine1" becomes "Address Line 1")
        const formattedFieldName = field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1');
        newErrors[field] = `${formattedFieldName} is required`;
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Updated handleContinueToPayment function
  const handleContinueToPayment = async () => {
    // Clear all errors first
    setErrors({});
    
    // Validate address
    const isValid = validateAddress();
    
    if (isValid) {
      try {
        const saved = await saveAddress();
        if (saved) {
          // Update the address state to match the saved address
          setAddress(savedAddress || address);
          setCheckoutStep('payment');
        }
      } catch (error) {
        // Handle any errors from saveAddress
        console.error('Error saving address:', error);
      }
    } else {
      // Set a general error message listing all missing fields
      const missingFields = Object.keys(errors).filter(key => errors[key]);
      if (missingFields.length > 0) {
        setErrors(prev => ({
          ...prev,
          general: `Please fill in all required address fields: ${missingFields.join(', ')}`
        }));
      }
    }
  };

  const handleEditAddress = () => {
    setIsEditingAddress(true);
  };

  if (isLoading && cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FDC700]"></div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center max-w-md bg-white p-8 rounded-2xl shadow-lg">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <RiShoppingCartLine className="text-4xl text-[#FDC700]" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Please login to view your cart</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to access your shopping cart</p>
          <Link 
            to="/login" 
            className="inline-flex items-center px-6 py-3 bg-[#FDC700] text-white font-medium rounded-lg hover:bg-[#e6b500] transition-colors shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            Login to Your Account
          </Link>
        </div>
      </div>
    );
  }

  // Progress indicator - Enhanced
  const renderProgressIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center">
        <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
          checkoutStep === 'cart' ? 'bg-[#FDC700] text-white shadow-md' : 
          checkoutStep === 'address' || checkoutStep === 'payment' ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
        }`}>
          {checkoutStep === 'cart' ? '1' : <RiCheckLine className="text-lg" />}
        </div>
        <div className={`flex-1 h-1 mx-2 transition-all duration-300 ${
          checkoutStep === 'address' || checkoutStep === 'payment' ? 'bg-green-500' : 'bg-gray-300'
        }`}></div>
        <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
          checkoutStep === 'address' ? 'bg-[#FDC700] text-white shadow-md' : 
          checkoutStep === 'payment' ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
        }`}>
          {checkoutStep === 'cart' ? '2' : checkoutStep === 'address' ? '2' : <RiCheckLine className="text-lg" />}
        </div>
        <div className={`flex-1 h-1 mx-2 transition-all duration-300 ${
          checkoutStep === 'payment' ? 'bg-green-500' : 'bg-gray-300'
        }`}></div>
        <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
          checkoutStep === 'payment' ? 'bg-[#FDC700] text-white shadow-md' : 'bg-gray-300 text-gray-600'
        }`}>
          3
        </div>
      </div>
      <div className="flex justify-between mt-2">
        <span className={`text-sm font-medium transition-colors duration-300 ${
          checkoutStep === 'cart' ? 'text-[#FDC700]' : 
          checkoutStep === 'address' || checkoutStep === 'payment' ? 'text-green-600' : 'text-gray-500'
        }`}>Cart</span>
        <span className={`text-sm font-medium transition-colors duration-300 ${
          checkoutStep === 'address' ? 'text-[#FDC700]' : 
          checkoutStep === 'payment' ? 'text-green-600' : 'text-gray-500'
        }`}>Address</span>
        <span className={`text-sm font-medium transition-colors duration-300 ${
          checkoutStep === 'payment' ? 'text-[#FDC700]' : 'text-gray-500'
        }`}>Payment</span>
      </div>
    </div>
  );

  // Use savedAddress if available and has been saved, otherwise use current address state
  const displayAddress = savedAddress && addressSaved ? savedAddress : address;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-4">
          <div className="flex items-center">
            <Link to="/" className="flex items-center text-[#FDC700] hover:text-[#e6b500] transition-colors duration-300">
              <RiArrowLeftLine className="mr-2 text-lg" /> 
              <span className="hidden sm:inline">Continue Shopping</span>
              <span className="sm:hidden">Back</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 ml-4">
              {checkoutStep === 'cart' ? 'Your Shopping Cart' : 
               checkoutStep === 'address' ? 'Shipping Address' : 'Payment Method'}
            </h1>
          </div>
          
          {checkoutStep === 'cart' && cartItems.length > 0 && (
            <button 
              onClick={handleClearCart}
              disabled={updating}
              className="px-4 py-2 text-sm font-medium cursor-pointer text-red-600 hover:text-red-800 disabled:opacity-50 transition-colors duration-300 flex items-center"
            >
              <RiDeleteBinLine className="mr-1" /> Clear Cart
            </button>
          )}
        </div>

        {/* Progress Indicator */}
        {checkoutStep !== 'cart' && renderProgressIndicator()}

        {/* Status Messages - Enhanced */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg border border-red-200 animate-fadeIn">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {message && (
          <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-lg border border-green-200 animate-fadeIn">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">Success</h3>
                <div className="mt-2 text-sm text-green-700">
                  <p>{message}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Error Display with Debug Info */}
        {errors.general && (
          <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg border border-red-200 animate-fadeIn">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{errors.general}</p>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-medium text-red-600 hover:text-red-800">Debug Information</summary>
                  <div className="mt-2 text-sm bg-red-50 p-3 rounded border border-red-100 overflow-x-auto">
                    <p><strong>Token:</strong> {token ? 'Present' : 'Missing'}</p>
                    <p><strong>Cart Items:</strong> {cartItems.length}</p>
                    <p><strong>Checkout Step:</strong> {checkoutStep}</p>
                    <p><strong>Payment Method:</strong> {paymentMethod}</p>
                    <p><strong>Address Fields:</strong></p>
                    <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-x-auto">
                      {JSON.stringify(displayAddress, null, 2)}
                    </pre>
                    {debugInfo.endpoint && (
                      <>
                        <p className="mt-2"><strong>Endpoint:</strong> {debugInfo.endpoint}</p>
                        <p><strong>Method:</strong> {debugInfo.method}</p>
                        <p><strong>Headers:</strong></p>
                        <pre className="text-xs bg-gray-100 p-2 rounded mt-1">
                          {JSON.stringify(debugInfo.headers, null, 2)}
                        </pre>
                        <p><strong>Body:</strong></p>
                        <pre className="text-xs bg-gray-100 p-2 rounded mt-1">
                          {JSON.stringify(debugInfo.body, null, 2)}
                        </pre>
                      </>
                    )}
                    {debugInfo.error && (
                      <>
                        <p className="mt-2"><strong>Error Name:</strong> {debugInfo.error.name}</p>
                        <p><strong>Error Message:</strong> {debugInfo.error.message}</p>
                        <p><strong>Error Stack:</strong></p>
                        <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-x-auto">
                          {debugInfo.error.stack}
                        </pre>
                        {debugInfo.error.response && (
                          <>
                            <p className="mt-2"><strong>Server Response:</strong></p>
                            <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-x-auto">
                              {JSON.stringify(debugInfo.error.response, null, 2)}
                            </pre>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </details>
              </div>
            </div>
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <RiShoppingCartLine className="text-5xl text-[#FDC700]" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">Add some products to your cart to continue shopping</p>
            <Link 
              to="/" 
              className="inline-flex items-center px-6 py-3 bg-[#FDC700] text-white font-medium rounded-lg hover:bg-[#e6b500] transition-colors shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Cart View - Enhanced */}
            {checkoutStep === 'cart' && (
              <>
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6 sm:mb-8">
                  <div className="divide-y divide-gray-200">
                    {cartItems.map(item => {
                      const product = item.product || {};
                      const productId = product.ref_Id || product._id || product.id || '';
                      const productName = product.name || product.title || 'Unnamed Product';
                      const productImage = getProductImage(product);
                      // Use the helper function to get the correct price
                      const productPrice = getProductPrice(product);
                      const productDescription = product.description || '';
                      
                      return (
                        <div key={productId} className="p-4 sm:p-6 flex flex-col sm:flex-row transition-all duration-300 hover:bg-gray-50">
                          <div className="flex-shrink-0 w-full sm:w-32 h-32 bg-gray-100 rounded-lg mb-4 sm:mb-0 sm:mr-6 overflow-hidden">
                            <img 
                              src={productImage} 
                              alt={productName} 
                              className="w-full h-full object-contain p-2"
                              onError={handleImageError}
                            />
                          </div>
                          
                          <div className="flex-grow">
                            <div className="flex flex-col sm:flex-row sm:justify-between">
                              <div>
                                <h3 className="text-lg font-medium text-gray-900">{productName}</h3>
                                <p className="text-gray-600 mt-1 text-sm sm:text-base">{productDescription?.substring(0, 100)}...</p>
                                {/* Show discount price if available */}
                                {product.discountPrice && product.discountPrice < product.price && (
                                  <div className="mt-1">
                                    <span className="text-sm text-gray-500 line-through">₹{product.price.toFixed(2)}</span>
                                    <span className="ml-2 text-sm font-medium text-green-600">₹{product.discountPrice.toFixed(2)}</span>
                                  </div>
                                )}
                              </div>
                              <p className="text-lg font-medium text-[#FDC700] mt-2 sm:mt-0">₹{(productPrice * item.quantity).toFixed(2)}</p>
                            </div>
                            
                            <div className="flex flex-wrap items-center justify-between mt-4 gap-4">
                              <div className="flex items-center">
                                <span className="text-gray-700 mr-3 text-sm sm:text-base">Qty: {item.quantity}</span>
                                
                                <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                                  <button 
                                    onClick={() => handleReduceFromCart(productId)}
                                    disabled={updating}
                                    className="px-2 sm:px-3 py-2 bg-gray-100 cursor-pointer text-gray-700 hover:bg-gray-200 disabled:opacity-50 flex items-center transition-colors duration-300"
                                  >
                                    <RiSubtractLine />
                                    <span className="ml-1 hidden sm:inline">Reduce</span>
                                  </button>
                                  <button 
                                    onClick={() => handleIncreaseQuantity(productId)}
                                    disabled={updating}
                                    className="px-2 sm:px-3 py-2 cursor-pointer bg-[#FDC700] text-white hover:bg-[#e6b500] disabled:opacity-50 flex items-center transition-colors duration-300"
                                  >
                                    <RiAddLine />
                                    <span className="ml-1 hidden sm:inline">Add</span>
                                  </button>
                                </div>
                              </div>
                              
                              <button 
                                onClick={() => handleRemoveItem(productId)}
                                disabled={updating}
                                className="flex items-center text-red-600 cursor-pointer hover:text-red-800 disabled:opacity-50 transition-colors duration-300"
                              >
                                <RiDeleteBinLine className="mr-1" /> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {/* Order Summary - Enhanced */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-medium text-gray-900">Subtotal</span>
                    <span className="text-lg font-medium text-gray-900">₹{cartTotal.toFixed(2)}</span>
                  </div>
                  
                  <p className="text-gray-600 mb-6">Shipping and taxes calculated at checkout.</p>
                  
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                      onClick={handleCheckoutClick}
                      className="flex-1 px-6 py-3 cursor-pointer bg-[#FDC700] text-white font-medium rounded-lg hover:bg-[#e6b500] transition-colors shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      Proceed to Checkout
                    </button>
                    <Link 
                      to="/" 
                      className="flex-1 px-6 py-3 border cursor-pointer border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-center"
                    >
                      Continue Shopping
                    </Link>
                  </div>
                </div>
              </>
            )}

            {/* Address Step - Enhanced */}
            {checkoutStep === 'address' && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 sm:mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Shipping Address</h2>
                
                {savedAddress && !isEditingAddress && (
                  <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Saved Address</h3>
                      <button 
                        onClick={handleEditAddress}
                        className="flex items-center text-[#FDC700] cursor-pointer hover:text-[#e6b500] transition-colors duration-300"
                      >
                        <RiEditLine className="mr-1" /> Edit
                      </button>
                    </div>
                    <p className="text-gray-800"><strong>{savedAddress.fullName}</strong></p>
                    <p className="text-gray-800">{savedAddress.phone}</p>
                    <p className="text-gray-800">{savedAddress.addressLine1}</p>
                    <p className="text-gray-800">{savedAddress.addressLine2}</p>
                    <p className="text-gray-800">{savedAddress.city}, {savedAddress.state} {savedAddress.postalCode}</p>
                    <p className="text-gray-800">{savedAddress.country}</p>
                  </div>
                )}
                
                {(isEditingAddress || !savedAddress) && (
                  <form onSubmit={(e) => { e.preventDefault(); handleContinueToPayment(); }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          id="fullName"
                          name="fullName"
                          value={address.fullName}
                          onChange={handleAddressChange}
                          required
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-[#FDC700] focus:border-[#FDC700] transition-colors duration-300 ${
                            errors.fullName ? 'border-red-500 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="John Doe"
                        />
                        {renderFieldError('fullName')}
                      </div>
                      
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={address.phone}
                          onChange={handleAddressChange}
                          required
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-[#FDC700] focus:border-[#FDC700] transition-colors duration-300 ${
                            errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="+1 (555) 123-4567"
                        />
                        {renderFieldError('phone')}
                      </div>
                      
                      <div className="md:col-span-2">
                        <label htmlFor="addressLine1" className="block text-sm font-medium text-gray-700 mb-1">
                          Address Line 1 *
                        </label>
                        <input
                          type="text"
                          id="addressLine1"
                          name="addressLine1"
                          value={address.addressLine1}
                          onChange={handleAddressChange}
                          required
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-[#FDC700] focus:border-[#FDC700] transition-colors duration-300 ${
                            errors.addressLine1 ? 'border-red-500 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="123 Main Street"
                        />
                        {renderFieldError('addressLine1')}
                      </div>
                      
                      <div className="md:col-span-2">
                        <label htmlFor="addressLine2" className="block text-sm font-medium text-gray-700 mb-1">
                          Address Line 2 *
                        </label>
                        <input
                          type="text"
                          id="addressLine2"
                          name="addressLine2"
                          value={address.addressLine2}
                          onChange={handleAddressChange}
                          required
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-[#FDC700] focus:border-[#FDC700] transition-colors duration-300 ${
                            errors.addressLine2 ? 'border-red-500 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="Apartment, suite, etc."
                        />
                        {renderFieldError('addressLine2')}
                      </div>
                      
                      <div>
                        <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                          City *
                        </label>
                        <input
                          type="text"
                          id="city"
                          name="city"
                          value={address.city}
                          onChange={handleAddressChange}
                          required
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-[#FDC700] focus:border-[#FDC700] transition-colors duration-300 ${
                            errors.city ? 'border-red-500 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="New York"
                        />
                        {renderFieldError('city')}
                      </div>
                      
                      <div>
                        <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                          State / Province *
                        </label>
                        <input
                          type="text"
                          id="state"
                          name="state"
                          value={address.state}
                          onChange={handleAddressChange}
                          required
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-[#FDC700] focus:border-[#FDC700] transition-colors duration-300 ${
                            errors.state ? 'border-red-500 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="NY"
                        />
                        {renderFieldError('state')}
                      </div>
                      
                      <div>
                        <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">
                          Postal Code *
                        </label>
                        <input
                          type="text"
                          id="postalCode"
                          name="postalCode"
                          value={address.postalCode}
                          onChange={handleAddressChange}
                          required
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-[#FDC700] focus:border-[#FDC700] transition-colors duration-300 ${
                            errors.postalCode ? 'border-red-500 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="10001"
                        />
                        {renderFieldError('postalCode')}
                      </div>
                      
                      <div>
                        <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                          Country *
                        </label>
                        <input
                          type="text"
                          id="country"
                          name="country"
                          value={address.country}
                          onChange={handleAddressChange}
                          required
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-[#FDC700] focus:border-[#FDC700] transition-colors duration-300 ${
                            errors.country ? 'border-red-500 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="United States"
                        />
                        {renderFieldError('country')}
                      </div>
                    </div>
                    
                    <div className="mt-8 flex flex-col sm:flex-row gap-4">
                      <button
                        type="button"
                        onClick={handleBackToCart}
                        className="flex-1 px-6 py-3 border cursor-pointer border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors duration-300"
                      >
                        Back to Cart
                      </button>
                      <button
                        type="submit"
                        className="flex-1 px-6 py-3 bg-[#FDC700] cursor-pointer text-white font-medium rounded-lg hover:bg-[#e6b500] transition-colors duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                      >
                        Continue to Payment
                      </button>
                    </div>
                  </form>
                )}
                
                {!isEditingAddress && savedAddress && (
                  <div className="mt-8 flex flex-col sm:flex-row gap-4">
                    <button
                      type="button"
                      onClick={handleBackToCart}
                      className="flex-1 px-6 py-3 border cursor-pointer border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors duration-300"
                    >
                      Back to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('payment')}
                      className="flex-1 px-6 py-3 bg-[#FDC700] cursor-pointer text-white font-medium rounded-lg hover:bg-[#e6b500] transition-colors duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      Continue to Payment
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Payment Step - Enhanced */}
            {checkoutStep === 'payment' && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 sm:mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Method</h2>
                
                <div className="mb-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Shipping Address</h3>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Delivery Address</h3>
                      <button 
                        onClick={() => {
                          setCheckoutStep('address');
                          setIsEditingAddress(true);
                        }}
                        className="flex items-center text-[#FDC700] hover:text-[#e6b500] transition-colors duration-300"
                      >
                        <RiEditLine className="mr-1" /> Edit
                      </button>
                    </div>
                    <p className="text-gray-800"><strong>{displayAddress.fullName}</strong></p>
                    <p className="text-gray-800">{displayAddress.phone}</p>
                    <p className="text-gray-800">{displayAddress.addressLine1}</p>
                    <p className="text-gray-800">{displayAddress.addressLine2}</p>
                    <p className="text-gray-800">{displayAddress.city}, {displayAddress.state} {displayAddress.postalCode}</p>
                    <p className="text-gray-800">{displayAddress.country}</p>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h3>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="text-gray-900">₹{cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Shipping</span>
                      <span className="text-gray-900">₹0.00</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Tax</span>
                      <span className="text-gray-900">₹0.00</span>
                    </div>
                    <div className="flex justify-between mt-4 pt-4 border-t border-gray-200">
                      <span className="text-lg font-medium text-gray-900">Total</span>
                      <span className="text-lg font-medium text-[#FDC700]">₹{cartTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                
                <form onSubmit={handlePlaceOrder}>
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Method</h3>
                    <div className="space-y-4">
                      <div className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-[#FDC700] transition-colors duration-300 cursor-pointer">
                        <input
                          id="payment-cod"
                          name="paymentMethod"
                          type="radio"
                          value="cod"
                          checked={paymentMethod === 'cod'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="h-4 w-4 text-[#FDC700] focus:ring-[#FDC700] border-gray-300"
                        />
                        <label htmlFor="payment-cod" className="ml-3 block text-sm font-medium text-gray-700 flex-1 cursor-pointer">
                          Cash on Delivery
                        </label>
                      </div>
                      <div className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-[#FDC700] transition-colors duration-300 cursor-pointer">
                        <input
                          id="payment-card"
                          name="paymentMethod"
                          type="radio"
                          value="card"
                          checked={paymentMethod === 'card'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="h-4 w-4 text-[#FDC700] focus:ring-[#FDC700] border-gray-300"
                        />
                        <label htmlFor="payment-card" className="ml-3 block text-sm font-medium text-gray-700 flex-1 cursor-pointer">
                          Credit/Debit Card
                        </label>
                      </div>
                      <div className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-[#FDC700] transition-colors duration-300 cursor-pointer">
                        <input
                          id="payment-upi"
                          name="paymentMethod"
                          type="radio"
                          value="upi"
                          checked={paymentMethod === 'upi'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="h-4 w-4 text-[#FDC700] focus:ring-[#FDC700] border-gray-300"
                        />
                        <label htmlFor="payment-upi" className="ml-3 block text-sm font-medium text-gray-700 flex-1 cursor-pointer">
                          UPI
                        </label>
                      </div>
                      <div className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-[#FDC700] transition-colors duration-300 cursor-pointer">
                        <input
                          id="payment-netbanking"
                          name="paymentMethod"
                          type="radio"
                          value="netbanking"
                          checked={paymentMethod === 'netbanking'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="h-4 w-4 text-[#FDC700] focus:ring-[#FDC700] border-gray-300"
                        />
                        <label htmlFor="payment-netbanking" className="ml-3 block text-sm font-medium text-gray-700 flex-1 cursor-pointer">
                          Net Banking
                        </label>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-8 flex flex-col sm:flex-row gap-4">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('address')}
                      className="flex-1 px-6 py-3 border cursor-pointer border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors duration-300"
                    >
                      Back to Address
                    </button>
                    <button
                      type="submit"
                      disabled={placingOrder}
                      className="flex-1 px-6 py-3 bg-[#FDC700] cursor-pointer text-white font-medium rounded-lg hover:bg-[#e6b500] transition-colors duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none flex items-center justify-center"
                    >
                      {placingOrder ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Placing Order...
                        </>
                      ) : (
                        'Place Order'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CartPage;