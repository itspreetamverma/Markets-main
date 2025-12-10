import React from 'react';
import { FiCheckCircle, FiXCircle, FiUser, FiMapPin, FiCreditCard, FiClock, FiRefreshCw, FiPackage } from 'react-icons/fi';

const OrderCard = ({ order, isPending, onConfirm, onDecline, processingOrderId }) => {
  // Format date
  const formatDate = (dateString) => {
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
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4 border border-gray-200 hover:shadow-lg transition-shadow">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
        <div className="flex items-center mb-2 md:mb-0">
          <div className="bg-gray-100 p-2 rounded-lg mr-4">
            <FiPackage className="text-gray-600 text-xl" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">{order.product?.name || 'Product Name'}</h3>
            <p className="text-gray-500 text-sm">Order ID: {order._id}</p>
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="flex items-start">
          <FiUser className="text-gray-500 mt-1 mr-2" />
          <div>
            <p className="text-sm text-gray-500">Customer</p>
            <p className="font-medium">{order.user?.fullName || 'Customer Name'}</p>
          </div>
        </div>
        
        <div className="flex items-start">
          <FiMapPin className="text-gray-500 mt-1 mr-2" />
          <div>
            <p className="text-sm text-gray-500">Shipping Address</p>
            <p className="font-medium">{order.shippingAddress?.addressLine1}, {order.shippingAddress?.city}</p>
          </div>
        </div>
        
        <div className="flex items-start">
          <FiCreditCard className="text-gray-500 mt-1 mr-2" />
          <div>
            <p className="text-sm text-gray-500">Payment</p>
            <p className="font-medium">{order.paymentMethod}</p>
          </div>
        </div>
        
        <div className="flex items-start">
          <FiClock className="text-gray-500 mt-1 mr-2" />
          <div>
            <p className="text-sm text-gray-500">Order Date</p>
            <p className="font-medium">{formatDate(order.createdAt)}</p>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t border-gray-100">
        <div className="mb-3 sm:mb-0">
          <p className="text-sm text-gray-500">Quantity: {order.quantity}</p>
          <p className="font-semibold">Total: ${order.totalAmount?.toFixed(2)}</p>
        </div>
        
        {isPending && (
          <div className="flex space-x-3">
            <button
              onClick={() => onConfirm(order._id)}
              disabled={processingOrderId === order._id}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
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
              className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {processingOrderId === order._id ? (
                <FiRefreshCw className="animate-spin mr-2" />
              ) : (
                <FiXCircle className="mr-2" />
              )}
              Decline
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderCard;