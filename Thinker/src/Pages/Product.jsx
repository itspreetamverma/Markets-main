import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { addToCart } from '../Store/AuthCart';
import { FaList, FaShoppingCart, FaThLarge } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';

const ProductListPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth); // Get token from auth slice

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('default');
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/ecomerce.com/v1/product/all-product`);
        setProducts(response.data.products);
        setFilteredProducts(response.data.products);

        const uniqueCategories = [...new Set(response.data.products.map(p => p.category))];
        setCategories(uniqueCategories);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Filter & sort
  useEffect(() => {
    let result = [...products];
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory);
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.title.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    }
    switch (sortOption) {
      case 'price-low-high':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high-low':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
    }
    setFilteredProducts(result);
  }, [products, selectedCategory, searchTerm, sortOption]);

  // Add to cart
  const handleAddToCart = async (product) => {
    if (!token) {
      navigate('/login');
      return;
    }
    if (product.stock === 0) {
      alert('This product is out of stock');
      return;
    }

    const cartItem = {
      productId: product.ref_Id,
      quantity: 1
    };

    try {
      await dispatch(addToCart(cartItem)).unwrap(); // unwrap to catch errors
      setToastMessage('Item added to cart!');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    } catch (err) {
      console.error(err);
      setToastMessage('Failed to add item.');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    for (let i = 0; i < fullStars; i++) stars.push(<i key={`full-${i}`} className="fas fa-star text-[#FDC700] text-sm"></i>);
    if (hasHalfStar) stars.push(<i key="half" className="fas fa-star-half-alt text-[#FDC700] text-sm"></i>);
    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) stars.push(<i key={`empty-${i}`} className="far fa-star text-[#FDC700] text-sm"></i>);
    return stars;
  };

  if (loading) return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FDC700]"></div></div>;
  if (error) return <div className="container mx-auto px-4 py-12 text-center">{error}</div>;

  return (
    <div className="bg-gray-50 min-h-screen relative">
      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-5 right-5 bg-green-600 text-white px-4 py-2 rounded shadow-lg z-50">
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">All Products</h1>
          <p className="text-gray-600 mt-2">Discover our wide range of products</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <input
              type="text"
              placeholder="Search products..."
              className="w-full md:flex-1 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select className="w-full md:w-64 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FDC700]" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="All">All Categories</option>
              {categories.map((c, i) => <option key={i} value={c}>{c}</option>)}
            </select>
            <select className="w-full md:w-48 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FDC700]" value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
              <option value="default">Sort By</option>
              <option value="price-low-high">Price: Low to High</option>
              <option value="price-high-low">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>
          </div>
        </div>

        {/* Products */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div key={product._id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="relative h-48 overflow-hidden">
                <img src={product.images?.[0] || `https://picsum.photos/seed/${product._id}/400/300`} alt={product.name} className="w-full h-full object-contain" />
                {product.stock === 0 && <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center object-contain justify-center"><span className="text-white font-bold text-lg">Out of Stock</span></div>}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-1 truncate">{product.title}</h3>
                <p className="text-gray-600 text-sm mb-3 truncate">{product.name}</p>
                <div className="flex items-center mb-3">
                  <div className="flex mr-2">{renderStars(product.averageRating)}</div>
                  <span className="text-gray-600 text-xs">{product.ratingCount > 0 ? `(${product.ratingCount})` : 'No reviews'}</span>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xl font-bold text-[#FDC700]">${product.price}</span>
                  <span className={`text-sm ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>{product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span>
                </div>
                <div className="flex gap-2">
                  <Link to={`/product/${product.ref_Id}`} className="flex-1 py-2 px-4 bg-[#FDC700] text-white text-center rounded-lg hover:bg-[#e6b500]">View Details</Link>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="p-2 border border-gray-300 cursor-pointer rounded-lg hover:bg-gray-100"
                    disabled={product.stock === 0}
                  >
                    <FaShoppingCart className="text-gray-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductListPage;
