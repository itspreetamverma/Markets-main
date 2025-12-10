import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

const HotSaleSection = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Title limiter function
  const limitTitle = (text = "", max = 20) =>
    text.length > max ? text.slice(0, max) + "..." : text;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/ecomerce.com/v1/product/all-product`
        );

        setProducts(res.data?.products || res.data || []);
        setLoading(false);
      } catch (error) {
        console.error("Fetch error:", error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading)
    return <p className="text-center py-10 text-lg font-semibold">Loading...</p>;

  // Show only 3 cards
  const hotSaleProducts = products.slice(0, 3);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 px-4 py-10">

      {/* LEFT BANNERS */}
      <div className="flex flex-col gap-6 col-span-1">
        <div className="bg-white p-6 rounded-xl shadow-md flex items-center justify-between">
          <div>
            <p className="text-blue-600 font-semibold">Latest Laptop</p>
            <h2 className="text-xl font-semibold">Intel i10</h2>
            <h2 className="text-2xl font-bold">Self detctct type sensior</h2>
            <Link to='/product'>
            <button className="mt-4 bg-yellow-400 cursor-pointer px-5 py-2 rounded-md font-medium">
              Go Shop
            </button>
            </Link>
          </div>
          <img
            src="https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2013/06/15-6-Core-i7-3517U-Netbook-with-bluetooth-wifi-HDMI-VGA-Laptop-Computer-4M-Cache-Intel-1.jpg"
            className="w-40 h-40 object-contain"
            alt=""
          />
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md flex items-center justify-between">
          <div>
            <p className="text-blue-600 font-semibold">Get 50% Off</p>
            <h2 className="text-xl font-semibold">New Arrivals</h2>
            <h2 className="text-2xl font-bold">Sterto Headset.</h2>
            <Link to='/product'>
            <button className="mt-4 bg-yellow-400 cursor-pointer px-5 py-2 rounded-md font-medium">
              Go Shop
            </button>
            </Link>
          </div>
          <img
            src="https://demo.xpeedstudio.com/marketov2/wp-content/uploads/2018/04/Bluetooth-Headphones-Wireless-Stereo-Headset-1.jpg"
            className="w-40 h-40 object-contain"
            alt=""
          />
        </div>
      </div>

      {/* RIGHT HOT SALE SECTION */}
      <div className="col-span-2">
        <h2 className="text-2xl font-semibold mb-4">Hot Sale</h2>

        {/* 3 Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotSaleProducts.map((product) => {
            const sold = product.sold || 0;
            const stock = product.stock || 0;
            const available = stock - sold;

            // Percentage for progress bar
            const percent = stock > 0 ? (sold / stock) * 100 : 0;

            return (
              <Link key={product._id} to={`/product/${product.ref_Id}`}>
              <div
                key={product._id}
                className="bg-white p-4 rounded-xl shadow-md text-center relative"
              >
                <span className="absolute top-4 right-4 bg-green-500 text-white text-sm px-3 py-1 rounded-full">
                  {product.discountPercent || 15}% Offer
                </span>

                <img
                  src={product.images?.[0] || product.thumbnail}
                  alt={product.title}
                  className="w-full h-32 object-contain mb-4"
                />

                <h3 className="text-lg font-medium">
                  {limitTitle(product.title, 20)}
                </h3>

                <div className="mt-2">
                  <span className="line-through text-gray-400 mr-2">
                    ₹{product.price}
                  </span>
                  <span className="text-blue-600 font-semibold">
                    ₹{product.discountPrice || product.price}
                  </span>
                </div>

                {/* Stock and Sold from backend */}
                <div className="flex justify-between text-xs mt-3">
                  <p>Already Sold: {sold}</p>
                  <p>Available: {available}</p>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div
                    className="h-2 bg-yellow-400 rounded-full"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>

                <p className="mt-3 text-yellow-500 font-medium">
                  Hurry up! Offer ends in:
                </p>

                <div className="flex justify-center gap-2 mt-2">
                  {["Days", "Hours", "Minutes", "Seconds"].map((label, index) => (
                    <div key={index} className="text-center">
                      <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center font-bold">
                        0
                      </div>
                      <p className="text-xs mt-1">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
              </Link>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default HotSaleSection;
