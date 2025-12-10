import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  FaStore, FaBox, FaShoppingCart, FaStar, FaStarHalfAlt, FaRegStar,
  FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendarAlt, FaTruck
} from 'react-icons/fa';

const API_BASE_URL =  import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

const SellerProfile = () => {

  const [sellerData, setSellerData] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // ⭐ Fetch Data Using Axios
  useEffect(() => {
    const fetchAllData = async () => {

      try {
        const token = localStorage.getItem("sellerToken");

        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        // 1️⃣ Fetch Seller Profile
        const profileRes = await axios.get(
          `${API_BASE_URL}/ecomerce.com/v1/seller/seller-profile`,
          config
        );

        // 2️⃣ Fetch Seller Products
        const productsRes = await axios.post(
          `${API_BASE_URL}/ecomerce.com/v1/product/find-product-seller`,
          {},
          config
        );

        // 3️⃣ Fetch Seller Orders
        const ordersRes = await axios.get(
          `${API_BASE_URL}/ecomerce.com/v1/order/all-order-seller`,
          config
        );

        // Set State (✔ Correct Keys)
        setSellerData(profileRes.data.data);
        setProducts(productsRes.data.products || []);
        setOrders(ordersRes.data.data || []);

      } catch (error) {
        console.error("Error loading data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center text-xl font-semibold">
        Loading...
      </div>
    );
  }

  if (!sellerData) {
    return (
      <div className="min-h-screen flex justify-center items-center text-xl font-semibold text-red-500">
        Failed to load seller data
      </div>
    );
  }

  // ⭐ Stats (✔ FIXED .length() BUG)
  const stats = {
    totalProducts: products.length,
    totalOrders: orders.length,
    avgRating:
      products.length > 0
        ? (products.reduce((sum, p) => sum + (p.rating || 0), 0) / products.length).toFixed(1)
        : 0,
    totalRevenue: orders.reduce((sum, o) => sum + (o.total || 0), 0).toFixed(2),
  };

  // ⭐ Render Stars
  const renderStars = (rating) => {
    const stars = [];
    const full = Math.floor(rating);
    const half = rating % 1 !== 0;
    const empty = 5 - full - (half ? 1 : 0);

    for (let i = 0; i < full; i++) stars.push(<FaStar key={`f${i}`} className="text-[#FDC700]" />);
    if (half) stars.push(<FaStarHalfAlt key="h" className="text-[#FDC700]" />);
    for (let i = 0; i < empty; i++) stars.push(<FaRegStar key={`e${i}`} className="text-[#FDC700]" />);

    return stars;
  };

  // ⭐ Order Status Colors
  const getStatusBadge = (status) => {
    switch (status) {
      case "Delivered": return "bg-green-100 text-green-800";
      case "Processing": return "bg-blue-100 text-blue-800";
      case "Shipped": return "bg-yellow-100 text-yellow-800";
      case "Pending": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-[#FDC700] to-[#FDC700]/90 h-2"></div>

          <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6">

            <div className="w-24 h-24 rounded-full bg-[#FDC700]/20 flex items-center justify-center">
              <FaStore className="text-4xl text-[#FDC700]" />
            </div>

            <div className="flex-grow">
              <h1 className="text-3xl font-bold">{sellerData.storeName}</h1>
              <p className="text-gray-600 mt-1">Owner: {sellerData.name}</p>
              <p className="text-gray-600 mt-2">{sellerData.storeDescription}</p>

              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center text-gray-700">
                  <FaEnvelope className="mr-2 text-[#FDC700]" /> {sellerData.email}
                </div>
                <div className="flex items-center text-gray-700">
                  <FaPhone className="mr-2 text-[#FDC700]" /> {sellerData.phone}
                </div>
                <div className="flex items-center text-gray-700">
                  <FaMapMarkerAlt className="mr-2 text-[#FDC700]" /> {sellerData.storeAddress}
                </div>
              </div>
            </div>

            {/* Rating Box */}
            <div className="bg-[#FDC700]/10 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-[#FDC700]">{stats.avgRating}</div>
              <div className="flex justify-center mt-1">{renderStars(stats.avgRating)}</div>
              <p className="text-sm text-gray-600 mt-1">Average Rating</p>
            </div>

          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={<FaBox />} label="Products" value={stats.totalProducts} />
          <StatCard icon={<FaShoppingCart />} label="Orders" value={stats.totalOrders} />
          <StatCard icon={<FaStar />} label="Rating" value={`${stats.avgRating}/5`} />
          <StatCard icon={<FaTruck />} label="Revenue" value={`$${stats.totalRevenue}`} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Products Section */}
          <SectionCard title="Your Products" icon={<FaBox />}>
            {products.map(product => (
              <div key={product._id} className="p-6 border-b hover:bg-gray-50">
                <div className="flex items-start">
                  <img src={product.images?.[0]} className="w-16 h-16 rounded-lg" alt="" />
                  <div className="ml-4 flex-grow">
                    <h3 className="font-medium">{product.name}</h3>
                    <p className="text-gray-600 text-sm">{product.description}</p>
                    <div className="flex mt-1">{renderStars(product.rating)}</div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${product.price}</p>
                    <p className="text-sm text-gray-600">Stock: {product.stock}</p>
                  </div>
                </div>
              </div>
            ))}
          </SectionCard>

          {/* Orders Section */}
          <SectionCard title="Recent Orders" icon={<FaShoppingCart />}>
            {orders.map(order => (
              <div key={order._id} className="p-6 border-b hover:bg-gray-50">
                <div className="flex justify-between">
                  <h3 className="font-medium">{order.orderNumber}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Customer: {order.customerName}
                </p>
                <div className="flex text-sm text-gray-500 mt-1">
                  <FaCalendarAlt className="mr-1" /> {order.date}
                </div>
              </div>
            ))}
          </SectionCard>

        </div>

      </div>
    </div>
  );
};

// Reusable Stat Card
const StatCard = ({ icon, label, value }) => (
  <div className="bg-white rounded-xl shadow-md p-6 flex items-center">
    <div className="p-3 rounded-lg bg-[#FDC700]/10 text-[#FDC700] text-xl">{icon}</div>
    <div className="ml-4">
      <h3 className="text-lg font-semibold">{label}</h3>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </div>
);

// Section Wrapper
const SectionCard = ({ title, icon, children }) => (
  <div className="bg-white rounded-xl shadow-md overflow-hidden">
    <div className="px-6 py-4 border-b flex items-center text-xl font-bold">
      <span className="mr-2 text-[#FDC700]">{icon}</span> {title}
    </div>
    {children}
  </div>
);

export default SellerProfile;
