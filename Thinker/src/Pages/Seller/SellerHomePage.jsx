import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

import { FiPackage, FiShoppingCart, FiDollarSign, FiUsers, FiRefreshCw, FiTrendingUp, FiStar, FiClock, FiCheckCircle, FiXCircle, FiAlertCircle } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const SellerHomePage = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    revenue: 0,
    customers: 0,
  });

  const navigate = useNavigate()

  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const sellerToken = useSelector((state) => state.sellerAuth.token);

  useEffect(()=>{
    if (!sellerToken) {
        navigate('/seller/sellerlogin')
    }
  },[sellerToken])
  useEffect(() => {
    if (sellerToken) fetchDashboardData();
  }, [sellerToken]);

  const fetchDashboardData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    
    try {
      // 🔹 Fetch Seller Products
      const productRes = await axios.post(
        "http://localhost:3000/ecomerce.com/v1/product/find-product-seller",
        {},
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );

      const products = productRes.data?.products || [];

      // 🔹 Fetch Seller Orders
      const orderRes = await axios.get(
        "http://localhost:3000/ecomerce.com/v1/order/all-order-seller",
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );

      const orders = orderRes.data?.orders || [];

      // 🔹 Top Products (by sold count)
      const top = [...products]
        .sort((a, b) => (b.sold || 0) - (a.sold || 0))
        .slice(0, 4);

      // 🔹 Calculate Revenue
      const revenueSum = orders
        .filter((o) => o.paymentStatus === "PAID")
        .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

      // 🔹 Update Stats
      setStats({
        totalProducts: products.length,
        totalOrders: orders.length,
        revenue: revenueSum,
        customers: new Set(orders.map((o) => o.userId)).size,
      });

      // 🔹 Set Recent Orders (latest 5)
      setRecentOrders(orders.slice(0, 5));

      // 🔹 Format Top Products
      setTopProducts(
        top.map((p) => ({
          id: p._id,
          name: p.title || p.name || "Untitled",
          sales: p.sold || 0,
          revenue: (p.sold || 0) * (p.price || 0),
          image: p.images?.[0] || null,
        }))
      );
    } catch (error) {
      console.error(
        "Dashboard Error:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered':
        return <span className="px-2 py-1 text-xs font-semibold leading-tight text-green-700 bg-green-100 rounded-full">Delivered</span>;
      case 'shipped':
        return <span className="px-2 py-1 text-xs font-semibold leading-tight text-blue-700 bg-blue-100 rounded-full">Shipped</span>;
      case 'processing':
        return <span className="px-2 py-1 text-xs font-semibold leading-tight text-yellow-700 bg-yellow-100 rounded-full">Processing</span>;
      case 'cancelled':
        return <span className="px-2 py-1 text-xs font-semibold leading-tight text-red-700 bg-red-100 rounded-full">Cancelled</span>;
      default:
        return <span className="px-2 py-1 text-xs font-semibold leading-tight text-gray-700 bg-gray-100 rounded-full">Pending</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Seller Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">Welcome back! Here's what's happening with your store today.</p>
          </div>
          <button
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
            className="flex items-center px-4 py-2 bg-[#FDC700] text-gray-900 rounded-lg hover:bg-[#FDC700]/90 transition-colors disabled:opacity-50"
          >
            <FiRefreshCw className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FDC700]"></div>
          </div>
        )}

        {!loading && (
          <>
            {/* Stats Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-2">
              <StatCard
                title="Total Products"
                value={stats.totalProducts}
                icon={<FiPackage className="h-6 w-6 text-[#FDC700]" />}
                color="bg-blue-50"
                change="+12%"
              />
              <StatCard
                title="Total Orders"
                value={stats.totalOrders}
                icon={<FiShoppingCart className="h-6 w-6 text-[#FDC700]" />}
                color="bg-green-50"
                change="+5%"
              />
              <StatCard
                title="Revenue"
                value={`₹${stats.revenue.toLocaleString()}`}
                icon={<FiDollarSign className="h-6 w-6 text-[#FDC700]" />}
                color="bg-yellow-50"
                change="+18%"
              />
              <StatCard
                title="Customers"
                value={stats.customers}
                icon={<FiUsers className="h-6 w-6 text-[#FDC700]" />}
                color="bg-purple-50"
                change="+8%"
              />
            </div>

            {/* Top Products + Recent Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
              <TopProducts topProducts={topProducts} />
              <RecentOrders orders={recentOrders} getStatusBadge={getStatusBadge} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/***** Components *****/

const StatCard = ({ title, value, icon, color, change }) => (
  <div className="bg-white shadow rounded-lg overflow-hidden transition-transform duration-200 hover:shadow-lg hover:-translate-y-1">
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <FiTrendingUp className="mr-1 h-3 w-3" />
          {change} from last month
        </span>
      </div>
    </div>
  </div>
);

const RecentOrders = ({ orders, getStatusBadge }) => (
  <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
    <div className="px-6 py-5 border-b border-gray-200">
      <h2 className="text-lg font-medium text-gray-900">Recent Orders</h2>
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {orders.length > 0 ? (
            orders.map((o, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{o._id?.substring(0, 8) || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {o.customerName || "Unknown"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                  ₹{o.totalAmount?.toLocaleString() || 0}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {getStatusBadge(o.orderStatus)}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                No orders found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
    <div className="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200">
      <div className="text-sm text-gray-700">
        Showing <span className="font-medium">1</span> to <span className="font-medium">{orders.length}</span> of{' '}
        <span className="font-medium">{orders.length}</span> results
      </div>
      <div className="flex space-x-2">
        <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
          Previous
        </button>
        <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
          Next
        </button>
      </div>
    </div>
  </div>
);

const TopProducts = ({ topProducts }) => (
  <div className="bg-white shadow rounded-lg overflow-hidden">
    <div className="px-6 py-5 border-b border-gray-200">
      <h2 className="text-lg font-medium text-gray-900">Top Products</h2>
    </div>
    <div className="flow-root">
      <ul className="divide-y divide-gray-200">
        {topProducts.length > 0 ? (
          topProducts.map((p, i) => (
            <li key={p.id || i} className="py-4 px-6 hover:bg-gray-50">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <div className="h-10 w-10 rounded-md bg-[#FDC700]/10 flex items-center justify-center">
                    <span className="text-[#FDC700] font-bold">{i + 1}</span>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                  <p className="text-sm text-gray-500">{p.sales} sold</p>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">₹{p.revenue.toLocaleString()}</div>
                </div>
              </div>
            </li>
          ))
        ) : (
          <li className="py-12 px-6 text-center">
            <div className="flex flex-col items-center justify-center">
              <FiPackage className="h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No products</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by adding a new product.</p>
            </div>
          </li>
        )}
      </ul>
    </div>
    <div className="bg-gray-50 px-6 py-3 flex items-center justify-center border-t border-gray-200">
      <button className="text-sm font-medium text-[#FDC700] hover:text-[#FDC700]/80">
        View all products
      </button>
    </div>
  </div>
);

export default SellerHomePage;