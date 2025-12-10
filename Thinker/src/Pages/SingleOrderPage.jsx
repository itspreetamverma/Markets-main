import axios from 'axios';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaTruck, FaCheckCircle, FaTimesCircle, FaClock, FaUser, FaBox, FaMapMarkerAlt, FaCreditCard, FaCalendarAlt, FaDollarSign } from 'react-icons/fa';
import { format } from 'date-fns';
import { useSelector } from 'react-redux';

const API_BASE_URL =  import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";


const SingleOrderPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
  const token = useSelector((state)=> state.auth.token)

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${API_BASE_URL}/ecomerce.com/v1/order/order-user/${orderId}`,
           {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
        );
        if (response.data && response.data.order) {
          setOrder(response.data.order);
        } else {
          setError("Order not found");
        }
      } catch (error) {
        console.error("Fetch Error:", error);
        setError(error.response?.data?.message || "Failed to fetch order details");
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrderDetails();
  }, [orderId]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <FaClock className="text-yellow-500" />;
      case 'shipped': return <FaTruck className="text-blue-500" />;
      case 'delivered': return <FaCheckCircle className="text-green-500" />;
      case 'cancelled': return <FaTimesCircle className="text-red-500" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'shipped': return 'bg-blue-100 text-blue-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!order) return;
    
    try {
      setStatusUpdateLoading(true);
      const response = await axios.post(
        `${API_BASE_URL}/ecomerce.com/v1/order/order-cancel/${orderId}`,
        { status: newStatus },
         {
        headers: {
          Authorization: `Bearer ${token}`,   // ✅ FIX 1 — using token
        },}
      );
      
      if (response.data && response.data.success) {
        setOrder(response.data.order);
      } else {
        setError("Failed to update order status");
      }
    } catch (error) {
      console.error("Update Error:", error);
      setError(error.response?.data?.message || "Failed to update order status");
    } finally {
      setStatusUpdateLoading(false);
    }
  };

  const handleGoBack = () => {
    navigate('/orders');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FAD13C] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex justify-center items-center">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 max-w-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                {error}
              </p>
              <button 
                onClick={handleGoBack}
                className="mt-2 text-sm font-medium cursor-pointer text-red-600 hover:text-red-500"
              >
                Back to Orders
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-white flex justify-center items-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-800">Order not found</h2>
          <button 
            onClick={handleGoBack}
            className="mt-4 px-4 py-2 bg-[#FAD13C] cursor-pointer text-white rounded-lg hover:bg-[#e0bc36]"
          >
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm py-4 px-6 flex items-center">
        <button 
          onClick={handleGoBack}
          className="flex items-center cursor-pointer text-gray-600 hover:text-gray-900 mr-4"
        >
          <FaArrowLeft className="mr-2" /> Back to Orders
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Order Details</h1>
      </header>

      <main className="p-6 max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow overflow-hidden">
          {/* Order Header */}
          <div className="bg-gradient-to-r from-[#FAD13C] to-[#f0c030] p-6 text-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold">Order #{order._id}</h2>
                <p className="mt-1 opacity-90">
                  Placed on {order.createdAt ? format(new Date(order.createdAt), 'MMMM dd, yyyy') : 'N/A'}
                </p>
              </div>
              <div className="mt-4 md:mt-0 flex items-center">
                {getStatusIcon(order.status)}
                <span className={`ml-2 px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                  {order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : 'Unknown'}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* Order Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center">
                  <FaUser className="text-gray-500 mr-2" />
                  <h3 className="font-medium text-gray-700">Customer</h3>
                </div>
                <p className="mt-2 font-semibold">{order.user?.name || 'N/A'}</p>
                <p className="text-sm text-gray-600">{order.user?.email || 'N/A'}</p>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center">
                  <FaCalendarAlt className="text-gray-500 mr-2" />
                  <h3 className="font-medium text-gray-700">Order Date</h3>
                </div>
                <p className="mt-2 font-semibold">
                  {order.createdAt ? format(new Date(order.createdAt), 'MMMM dd, yyyy') : 'N/A'}
                </p>
                <p className="text-sm text-gray-600">
                  {order.createdAt ? format(new Date(order.createdAt), 'h:mm a') : 'N/A'}
                </p>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center">
                  <FaDollarSign className="text-gray-500 mr-2" />
                  <h3 className="font-medium text-gray-700">Total Amount</h3>
                </div>
                <p className="mt-2 font-semibold text-lg">${order.totalAmount ? order.totalAmount.toFixed(2) : '0.00'}</p>
                <p className="text-sm text-gray-600">
                  {order.quantity} item{order.quantity !== 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Product Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <FaBox className="mr-2 text-[#FAD13C]" /> Product Details
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex">
                    {order.product ? (
                      <img 
  src={order.product?.images?.[0]} 
  alt={order.product?.name} 
  className="w-20 h-20 object-contain rounded-lg mr-4"
/>
                    ) : (
                      <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center mr-4">
                        <span className="text-gray-500">No Image</span>
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold text-gray-800">{order.product?.name || 'N/A'}</h4>
                      <p className="text-sm text-gray-600 mt-1">SKU: {order.product?.SKU || 'N/A'}</p>
                      <p className="text-sm text-gray-600">Quantity: {order.quantity || 0}</p>
                      <p className="font-medium mt-2">
                        ${order.price ? order.price.toFixed(2) : '0.00'} each
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <FaCreditCard className="mr-2 text-[#FAD13C]" /> Payment Information
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="font-medium">{order.paymentMethod ? order.paymentMethod.toUpperCase() : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Payment Status:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getPaymentColor(order.paymentStatus)}`}>
                      {order.paymentStatus ? order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1) : 'Unknown'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Paid:</span>
                    <span className="font-medium">${order.totalAmount ? order.totalAmount.toFixed(2) : '0.00'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <FaMapMarkerAlt className="mr-2 text-[#FAD13C]" /> Shipping Address
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="font-medium">{order.shippingAddress?.fullName || 'N/A'}</p>
                <p className="text-gray-600">{order.shippingAddress?.phone || 'N/A'}</p>
                <p className="mt-2">{order.shippingAddress?.addressLine1 || 'N/A'}</p>
                {order.shippingAddress?.addressLine2 && (
                  <p>{order.shippingAddress.addressLine2}</p>
                )}
                <p>
                  {order.shippingAddress?.city || 'N/A'}, {order.shippingAddress?.state || 'N/A'} {order.shippingAddress?.postalCode || 'N/A'}
                </p>
                <p>{order.shippingAddress?.country || 'N/A'}</p>
              </div>
            </div>

            {/* Order Status Management */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Status Management</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex flex-wrap gap-3">
                  <button
                    className={`px-4 py-2 rounded-lg ${
                      order.status === 'pending' 
                        ? 'bg-yellow-500 text-white' 
                        : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                    } disabled:opacity-50`}
                  >
                    Mark as Pending
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg ${
                      order.status === 'shipped' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                    } disabled:opacity-50`}
                  >
                    Mark as Shipped
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg ${
                      order.status === 'delivered' 
                        ? 'bg-green-500 text-white' 
                        : 'bg-green-100 text-green-800 hover:bg-green-200'
                    } disabled:opacity-50`}
                  >
                    Mark as Delivered
                  </button>
                  <button
                    onClick={() => handleStatusUpdate('cancelled')}
                    disabled={order.status === 'cancelled' || statusUpdateLoading}
                    className={`px-4 py-2 rounded-lg ${
                      order.status === 'cancelled' 
                        ? 'bg-red-500 text-white' 
                        : 'bg-red-100 text-red-800 hover:bg-red-200'
                    } disabled:opacity-50`}
                  >
                    Cancel Order
                  </button>
                </div>
                {statusUpdateLoading && (
                  <p className="mt-3 text-sm text-gray-600">Updating status...</p>
                )}
              </div>
            </div>

            {/* Order Timeline */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Timeline</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-500 flex items-center justify-center">
                      <FaCheckCircle className="text-white text-xs" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">Order Placed</p>
                      <p className="text-sm text-gray-500">
                        {order.createdAt ? format(new Date(order.createdAt), 'MMMM dd, yyyy at h:mm a') : 'N/A'}
                      </p>
                    </div>
                  </div>
                  
                  {order.status === 'shipped' || order.status === 'delivered' ? (
                    <div className="flex items-start">
                      <div className="flex-shrink-0 h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center">
                        <FaTruck className="text-white text-xs" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">Order Shipped</p>
                        <p className="text-sm text-gray-500">
                          {order.updatedAt ? format(new Date(order.updatedAt), 'MMMM dd, yyyy at h:mm a') : 'N/A'}
                        </p>
                      </div>
                    </div>
                  ) : null}
                  
                  {order.status === 'delivered' ? (
                    <div className="flex items-start">
                      <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-500 flex items-center justify-center">
                        <FaCheckCircle className="text-white text-xs" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">Order Delivered</p>
                        <p className="text-sm text-gray-500">
                          {order.updatedAt ? format(new Date(order.updatedAt), 'MMMM dd, yyyy at h:mm a') : 'N/A'}
                        </p>
                      </div>
                    </div>
                  ) : null}
                  
                  {order.status === 'cancelled' ? (
                    <div className="flex items-start">
                      <div className="flex-shrink-0 h-5 w-5 rounded-full bg-red-500 flex items-center justify-center">
                        <FaTimesCircle className="text-white text-xs" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">Order Cancelled</p>
                        <p className="text-sm text-gray-500">
                          {order.updatedAt ? format(new Date(order.updatedAt), 'MMMM dd, yyyy at h:mm a') : 'N/A'}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SingleOrderPage;