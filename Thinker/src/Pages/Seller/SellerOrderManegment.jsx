import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPackage, FiRefreshCw, FiFilter, FiSearch, FiCheckCircle, FiXCircle, FiShoppingBag, FiDollarSign, FiClock, FiUser, FiMapPin, FiCreditCard, FiBarChart2, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL =  import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

const SellerOrderManagement = () => {
  const navigate = useNavigate()
  const [pendingOrders, setPendingOrders] = useState([]);
  const [confirmedOrders, setConfirmedOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [processingOrderId, setProcessingOrderId] = useState(null);

  // Fetch pending orders
  useEffect(()=> {
    const sellerToken = localStorage.getItem('sellerToken')
    if (!sellerToken) {
      navigate('/seller/sellerlogin')
    }
  })
  const fetchPendingOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/ecomerce.com/v1/order/pending-order-confirm`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('sellerToken')}`
        }
      });
      
      
      // Handle different response structures
      let orders = [];
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        orders = response.data.data;
      } else if (response.data && Array.isArray(response.data)) {
        orders = response.data;
      } else if (response.data && response.data.orders && Array.isArray(response.data.orders)) {
        orders = response.data.orders;
      } else if (response.data && response.data.success && response.data.orders) {
        orders = response.data.orders;
      }
      
      setPendingOrders(orders);
      setError(null);
    } catch (err) {
      setError('Failed to fetch pending orders');
      console.error('Error fetching pending orders:', err);
      setPendingOrders([]); // Set to empty array on error
    } finally {
      setLoading(false);
    }
  };

  // Fetch confirmed orders
  const fetchConfirmedOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/ecomerce.com/v1/order/orders?action=list`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('sellerToken')}`
        }
      });
      
      
      // Handle different response structures
      let orders = [];
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        orders = response.data.data;
      } else if (response.data && Array.isArray(response.data)) {
        orders = response.data;
      } else if (response.data && response.data.orders && Array.isArray(response.data.orders)) {
        orders = response.data.orders;
      } else if (response.data && response.data.success && response.data.orders) {
        orders = response.data.orders;
      }
      
      setConfirmedOrders(orders);
      setError(null);
    } catch (err) {
      setError('Failed to fetch confirmed orders');
      console.error('Error fetching confirmed orders:', err);
      setConfirmedOrders([]); // Set to empty array on error
    } finally {
      setLoading(false);
    }
  };

  // Confirm an order
  const confirmOrder = async (orderId) => {
    try {
      setProcessingOrderId(orderId);
      const response = await axios.get(`${API_BASE_URL}/ecomerce.com/v1/order/orders?action=confirm&orderId=${orderId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('sellerToken')}`
        }
      });
      
      
      // Handle different response structures
      let updatedOrder = null;
      if (response.data && response.data.data) {
        updatedOrder = response.data.data;
      } else if (response.data && response.data.order) {
        updatedOrder = response.data.order;
      } else if (response.data && response.data.success && response.data.order) {
        updatedOrder = response.data.order;
      } else {
        updatedOrder = response.data;
      }
      
      if (updatedOrder) {
        // Remove from pending and add to confirmed
        setPendingOrders(pendingOrders.filter(order => order._id !== orderId));
        setConfirmedOrders([updatedOrder, ...confirmedOrders]);
      } else {
        // If no order data returned, just remove from pending
        setPendingOrders(pendingOrders.filter(order => order._id !== orderId));
      }
    } catch (err) {
      setError('Failed to confirm order');
      console.error('Error confirming order:', err);
    } finally {
      setProcessingOrderId(null);
    }
  };

  // Decline an order
  const declineOrder = async (orderId) => {
    try {
      setProcessingOrderId(orderId);
      const response = await axios.get(`${API_BASE_URL}/ecomerce.com/v1/order/orders?action=decline&orderId=${orderId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('sellerToken')}`
        }
      });
      
      
      // Remove from pending orders
      setPendingOrders(pendingOrders.filter(order => order._id !== orderId));
    } catch (err) {
      setError('Failed to decline order');
      console.error('Error declining order:', err);
    } finally {
      setProcessingOrderId(null);
    }
  };

  // Filter orders based on search term
  const filterOrders = (orders) => {
    // Ensure orders is an array before filtering
    if (!Array.isArray(orders)) {
      return [];
    }
    if (!searchTerm) return orders;
    
    return orders.filter(order => {
      const searchLower = searchTerm.toLowerCase();
      return (
        (order.product?.name?.toLowerCase().includes(searchLower)) ||
        (order.user?.fullName?.toLowerCase().includes(searchLower)) ||
        (order._id?.toLowerCase().includes(searchLower))
      );
    });
  };

  // Fetch orders when component mounts or tab changes
  useEffect(() => {
    if (activeTab === 'pending') {
      fetchPendingOrders();
    } else {
      fetchConfirmedOrders();
    }
  }, [activeTab]);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
      confirmed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Confirmed' },
      decline: { bg: 'bg-red-100', text: 'text-red-800', label: 'Declined' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  // Order Card Component
  const OrderCard = ({ order, isPending, onConfirm, onDecline, processingOrderId }) => {
    // Ensure order object exists
    if (!order) {
      console.error('OrderCard received null/undefined order'); // Debug log
      return null;
    }
    
    return (
      <div className="bg-white rounded-xl shadow-md p-6 mb-4 border border-gray-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
          <div className="flex items-center mb-2 md:mb-0">
            <div className="bg-[#FDC700]/10 p-3 rounded-xl mr-4">
              <FiPackage className="text-[#FDC700] text-xl" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900">{order.product?.name || 'Product Name'}</h3>
              <p className="text-gray-500 text-sm">Order ID: {order._id || 'N/A'}</p>
            </div>
          </div>
          <StatusBadge status={order.status || 'pending'} />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="flex items-start">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <FiUser className="text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Customer</p>
              <p className="font-medium text-gray-900">{order.user?.fullName || 'Customer Name'}</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <FiMapPin className="text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Shipping Address</p>
              <p className="font-medium text-gray-900">{order.shippingAddress?.addressLine1 || 'N/A'}, {order.shippingAddress?.city || 'N/A'}</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <FiCreditCard className="text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Payment</p>
              <p className="font-medium text-gray-900">{order.paymentMethod || 'N/A'}</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <FiClock className="text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Order Date</p>
              <p className="font-medium text-gray-900">{formatDate(order.createdAt)}</p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t border-gray-100">
          <div className="mb-3 sm:mb-0">
            <p className="text-sm text-gray-500">Quantity: {order.quantity || 0}</p>
            <p className="font-bold text-lg text-gray-900">Total: ${order.totalAmount?.toFixed(2) || '0.00'}</p>
          </div>
          
          {isPending ? (
            <div className="flex space-x-3">
              <button
                onClick={() => onConfirm(order._id)}
                disabled={processingOrderId === order._id}
                className="flex items-center px-4 py-2 cursor-pointer bg-[#FDC700] text-gray-900 rounded-lg hover:bg-[#FDC700]/90 transition-colors disabled:opacity-50 shadow-sm"
              >
                {processingOrderId === order._id ? (
                  <FiRefreshCw className="animate-spin mr-2" />
                ) : (
                  <FiCheckCircle className="mr-2" />
                )}
                Confirm
              </button>
              
              <button
                onClick={() => onDecline(order._id)}
                disabled={processingOrderId === order._id}
                className="flex items-center px-4 py-2 cursor-pointer bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 shadow-sm"
              >
                {processingOrderId === order._id ? (
                  <FiRefreshCw className="animate-spin mr-2" />
                ) : (
                  <FiXCircle className="mr-2" />
                )}
                Decline
              </button>
            </div>
          ) : (
            <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold flex items-center">
              <FiCheckCircle className="mr-2" />
              Confirmed
            </div>
          )}
        </div>
      </div>
    );
  };

  // Calculate stats
  const pendingCount = pendingOrders && Array.isArray(pendingOrders) ? pendingOrders.length : 0;
  const confirmedCount = confirmedOrders && Array.isArray(confirmedOrders) ? confirmedOrders.length : 0;
  const totalRevenue = confirmedOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  const avgOrderValue = confirmedCount > 0 ? totalRevenue / confirmedCount : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
            <p className="text-gray-600 mt-2">Manage and track your orders</p>
          </div>
          <button 
            onClick={() => activeTab === 'pending' ? fetchPendingOrders() : fetchConfirmedOrders()}
            className="mt-4 md:mt-0 flex items-center cursor-pointer px-4 py-2 bg-white text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors shadow-sm"
          >
            <FiRefreshCw className="mr-2" />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-yellow-100">
                <FiPackage className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pending Orders</p>
                <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-green-100">
                <FiCheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Confirmed Orders</p>
                <p className="text-2xl font-bold text-gray-900">{confirmedCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-blue-100">
                <FiDollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">${totalRevenue.toFixed(2)}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-purple-100">
                <FiBarChart2 className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Avg. Order Value</p>
                <p className="text-2xl font-bold text-gray-900">${avgOrderValue.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              className={`px-6 py-4 font-medium cursor-pointer text-sm flex items-center ${activeTab === 'pending' ? 'text-[#FDC700] border-b-2 border-[#FDC700]' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('pending')}
            >
              <FiPackage className="mr-2" />
              Pending Orders 
              {pendingCount > 0 && (
                <span className="ml-2 bg-[#FDC700]/20 text-[#FDC700] text-xs font-semibold px-2 py-0.5 rounded-full">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              className={`px-6 py-4 font-medium cursor-pointer text-sm flex items-center ${activeTab === 'confirmed' ? 'text-[#FDC700] border-b-2 border-[#FDC700]' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('confirmed')}
            >
              <FiCheckCircle className="mr-2" />
              Confirmed Orders 
              {confirmedCount > 0 && (
                <span className="ml-2 bg-[#FDC700]/20 text-[#FDC700] text-xs font-semibold px-2 py-0.5 rounded-full">
                  {confirmedCount}
                </span>
              )}
            </button>
          </div>
          
          {/* Search and Filter */}
          <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between">
            <div className="relative mb-4 sm:mb-0 sm:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search orders..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] sm:text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex items-center">
              <button className="flex items-center text-sm cursor-pointer text-gray-700 bg-white border border-gray-300 rounded-lg px-3 py-2 hover:bg-gray-50">
                <FiFilter className="mr-2" />
                Filter
              </button>
            </div>
          </div>
          
          {/* Content */}
          <div className="p-4">
            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}
            
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FDC700]"></div>
              </div>
            ) : (
              <>
                {activeTab === 'pending' && (
                  <>
                    {(!pendingOrders || !Array.isArray(pendingOrders) || pendingOrders.length === 0) ? (
                      <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <div className="inline-flex items-center justify-center bg-yellow-100 p-4 rounded-full mb-4">
                          <FiPackage className="h-8 w-8 text-yellow-600" />
                        </div>
                        <h3 className="mt-2 text-lg font-medium text-gray-900">No pending orders</h3>
                        <p className="mt-1 text-gray-500">You don't have any orders waiting for confirmation.</p>
                      </div>
                    ) : (
                      filterOrders(pendingOrders).map(order => (
                        <OrderCard 
                          key={order._id || Math.random()} 
                          order={order} 
                          isPending={true}
                          onConfirm={confirmOrder}
                          onDecline={declineOrder}
                          processingOrderId={processingOrderId}
                        />
                      ))
                    )}
                  </>
                )}
                
                {activeTab === 'confirmed' && (
                  <>
                    {(!confirmedOrders || !Array.isArray(confirmedOrders) || confirmedOrders.length === 0) ? (
                      <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <div className="inline-flex items-center justify-center bg-green-100 p-4 rounded-full mb-4">
                          <FiCheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                        <h3 className="mt-2 text-lg font-medium text-gray-900">No confirmed orders</h3>
                        <p className="mt-1 text-gray-500">You don't have any confirmed orders yet.</p>
                      </div>
                    ) : (
                      filterOrders(confirmedOrders).map(order => (
                        <OrderCard 
                          key={order._id || Math.random()} 
                          order={order} 
                          isPending={false}
                        />
                      ))
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerOrderManagement;