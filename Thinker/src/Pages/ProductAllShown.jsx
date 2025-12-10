import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBox, FaTag, FaDollarSign, FaWarehouse, FaEye, FaEdit, FaTrash, FaPlus, FaSearch, FaFilter, FaSortAmountDown, FaSortAmountUpAlt, FaStar, FaShoppingCart, FaChartLine, FaExclamationTriangle } from 'react-icons/fa';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE_URL =  import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";


const ProductList = () => {
  const navigate = useNavigate() 
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });
  const [filterCategory, setFilterCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const sellerToken = useSelector((state)=>state.sellerAuth.token)

useEffect(()=>{
if (!sellerToken) {
  navigate('/seller/sellerlogin')
}}
,[sellerToken])

  useEffect(() => {
    if(sellerToken) fetchProducts();
  }, [sellerToken]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      
      
      // Create axios instance with default headers
      const api = axios.create({
        baseURL: API_BASE_URL||'http://localhost:3000',
        headers: {
          'Authorization': `Bearer ${sellerToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Updated to the correct endpoint that works in Postman
      const response = await api.post('/ecomerce.com/v1/product/find-product-seller');
      
     
      
      // Handle different response structures
      let productsData = [];
      if (response.data) {
        if (response.data.data && Array.isArray(response.data.data)) {
          productsData = response.data.data;
        } else if (Array.isArray(response.data)) {
          productsData = response.data;
        } else if (response.data.products && Array.isArray(response.data.products)) {
          productsData = response.data.products;
        } else {
          console.error("Unexpected response format:", response.data);
          setError("Unexpected response format from server");
        }
      }
      
      // Extract unique categories
      const uniqueCategories = [...new Set(productsData.map(p => p.category).filter(Boolean))];
      setCategories(uniqueCategories);
      
      setProducts(productsData);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching products:', err);
      if (err.response) {
        console.error("Error response status:", err.response.status);
        console.error("Error response data:", err.response.data);
        setError(err.response.data?.message || `Server error: ${err.response.status}`);
      } else if (err.request) {
        console.error("No response received:", err.request);
        setError("No response from server. Please check your network connection.");
      } else {
        console.error("Request error:", err.message);
        setError(`Request error: ${err.message}`);
      }
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        
        // Create axios instance with default headers
        const api = axios.create({
          baseURL: API_BASE_URL || 'http://localhost:3000',
          headers: {
            'Authorization': `Bearer ${sellerToken}`,
            'Content-Type': 'application/json'
          }
        });
        
        // Updated to use the correct endpoint pattern
        await api.post(`/ecomerce.com/v1/product/delete-product/${id}`);
        
        // Remove the deleted product from the state
        setProducts(products.filter(product => product._id !== id));
      } catch (err) {
        console.error('Error deleting product:', err);
        setError(err.response?.data?.message || 'Failed to delete product');
      }
    }
  };


  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortedProducts = () => {
    const sortableProducts = [...products];
    if (sortConfig.key) {
      sortableProducts.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableProducts;
  };

  const filteredProducts = getSortedProducts().filter(product => {
    // Add null checks to prevent errors
    const name = product.name ? product.name.toLowerCase() : '';
    const title = product.title ? product.title.toLowerCase() : '';
    const category = product.category ? product.category.toLowerCase() : '';
    
    const matchesSearch = name.includes(searchTerm.toLowerCase()) || 
                          title.includes(searchTerm.toLowerCase()) || 
                          category.includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || 
                            (product.category && product.category === filterCategory);
    
    return matchesSearch && matchesCategory;
  });

  // Calculate statistics
  const totalProducts = products.length;
  const totalValue = products.reduce((sum, product) => sum + (product.price || 0) * (product.stock || 0), 0);
  const lowStockCount = products.filter(p => (p.stock || 0) < 10).length;
  const outOfStockCount = products.filter(p => (p.stock || 0) === 0).length;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Product Inventory</h1>
            <p className="mt-1 text-gray-600">Manage all your products in one place</p>
          </div>
          <div className="flex space-x-3 mt-4 md:mt-0">
            <button 
              onClick={() => setViewMode(viewMode === 'table' ? 'grid' : 'table')}
              className="flex items-center cursor-pointer px-4 py-2 bg-white text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              {viewMode === 'table' ? 'Grid View' : 'Table View'}
            </button>
            <Link to={'/seller/sellerscreateproduct'}>
            <button className="flex items-center px-4  cursor-pointer py-2 bg-[#FDC700] text-gray-900 rounded-lg hover:bg-[#FDC700]/90 transition-colors shadow-sm">
              <FaPlus className="mr-2" />
              Add New Product
            </button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-[#FDC700]/10">
                <FaBox className="h-6 w-6 text-[#FDC700]" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{totalProducts}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-green-100">
                <FaDollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Inventory Value</p>
                <p className="text-2xl font-bold text-gray-900">${totalValue.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-yellow-100">
                <FaExclamationTriangle className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Low Stock</p>
                <p className="text-2xl font-bold text-gray-900">{lowStockCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-red-100">
                <FaWarehouse className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Out of Stock</p>
                <p className="text-2xl font-bold text-gray-900">{outOfStockCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="w-full md:w-1/3">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <div className="relative">
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="appearance-none cursor-pointer pl-3 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                  <FaFilter className="h-4 w-4 text-gray-400" />
                </div>
              </div>
              
              <button
                onClick={() => requestSort('name')}
                className="flex items-center px-4 py-3 border cursor-pointer border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                {sortConfig.key === 'name' && sortConfig.direction === 'ascending' ? (
                  <FaSortAmountUpAlt className="h-4 w-4 mr-2" />
                ) : (
                  <FaSortAmountDown className="h-4 w-4 mr-2" />
                )}
                Sort by Name
              </button>
              
              <button
                onClick={() => requestSort('price')}
                className="flex items-center px-4 py-3 border cursor-pointer border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                {sortConfig.key === 'price' && sortConfig.direction === 'ascending' ? (
                  <FaSortAmountUpAlt className="h-4 w-4 mr-2" />
                ) : (
                  <FaSortAmountDown className="h-4 w-4 mr-2" />
                )}
                Sort by Price
              </button>
              
              <button
                onClick={fetchProducts}
                className="flex items-center px-4 py-3 cursor-pointer bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                </svg>
                Refresh
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md flex items-start">
            <svg className="w-5 h-5 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="font-medium">Error:</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FDC700]"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
            <FaBox className="mx-auto h-16 w-16 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No products found</h3>
            <p className="mt-2 text-gray-500">
              {searchTerm ? 'No products match your search.' : 'Get started by creating a new product.'}
            </p>
            <button 
              onClick={fetchProducts}
              className="mt-6 px-4 py-2 bg-[#FDC700] text-gray-900 rounded-lg hover:bg-[#FDC700]/90 transition shadow-sm"
            >
              Retry Loading Products
            </button>
          </div>
        ) : (
          <>
            {viewMode === 'table' ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredProducts.map((product) => (
                        <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-12 w-12">
                                {product.images && product.images.length > 0 ? (
                                  <img 
                                    className="h-12 w-12 rounded-lg object-cover" 
                                    src={product.images[0]} 
                                    alt={product.name}
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src = 'https://via.placeholder.com/48?text=No+Image';
                                    }}
                                  />
                                ) : (
                                  <div className="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center">
                                    <FaBox className="h-6 w-6 text-gray-400" />
                                  </div>
                                )}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                <div className="text-sm text-gray-500">{product.title}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{product.category}</div>
                            {product.subCategory && (
                              <div className="text-sm text-gray-500">{product.subCategory}</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-bold text-gray-900">${product.price}</div>
                            {product.discountPrice && (
                              <div className="text-sm text-gray-500 line-through">${product.discountPrice}</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="text-sm font-medium text-gray-900 mr-2">{product.stock || 0}</div>
                              {(product.stock || 0) < 10 && (product.stock || 0) > 0 && (
                                <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">Low</span>
                              )}
                              {(product.stock || 0) === 0 && (
                                <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">Out</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              product.status === 'active' ? 'bg-green-100 text-green-800' : 
                              product.status === 'inactive' ? 'bg-red-100 text-red-800' : 
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {product.status || 'active'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button className="text-[#FDC700] hover:text-[#FDC700]/80 p-2 rounded-full hover:bg-[#FDC700]/10 transition-colors mr-1" title="View">
                              <FaEye />
                            </button>
                            <button className="text-blue-600 hover:text-blue-900 p-2 rounded-full hover:bg-blue-100 transition-colors mr-1" title="Edit">
                              <FaEdit />
                            </button>
                            <button 
                              onClick={() => handleDelete(product._id)}
                              className="text-red-600 hover:text-red-900 p-2 cursor-pointer rounded-full hover:bg-red-100 transition-colors" title="Delete"
                            >
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
              </div>
            ) : (
              // Grid View
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                    <div className="relative">
                      {product.images && product.images.length > 0 ? (
                        <img 
                          src={product.images[0]} 
                          alt={product.name} 
                          className="w-full h-48 object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                          }}
                        />
                      ) : (
                        <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                          <FaBox className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      
                      <div className="absolute top-3 right-3 flex space-x-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          product.status === 'active' ? 'bg-green-100 text-green-800' : 
                          product.status === 'inactive' ? 'bg-red-100 text-red-800' : 
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {product.status || 'active'}
                        </span>
                      </div>
                      
                      {(product.stock || 0) === 0 && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                          <span className="px-3 py-1 text-sm font-medium bg-red-600 text-white rounded-full">Out of Stock</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">{product.name}</h3>
                      <p className="text-sm text-gray-600 mb-2 truncate">{product.title}</p>
                      
                      <div className="flex items-center mb-2">
                        <FaTag className="h-4 w-4 text-gray-500 mr-1" />
                        <span className="text-sm text-gray-600">{product.category}</span>
                        {product.subCategory && (
                          <span className="text-sm text-gray-500 ml-1">• {product.subCategory}</span>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <FaDollarSign className="h-4 w-4 text-gray-500 mr-1" />
                          <span className="text-lg font-bold text-gray-900">${product.price}</span>
                          {product.discountPrice && (
                            <span className="ml-2 text-sm text-gray-500 line-through">${product.discountPrice}</span>
                          )}
                        </div>
                        
                        <div className="flex items-center">
                          <FaWarehouse className="h-4 w-4 text-gray-500 mr-1" />
                          <span className="text-sm text-gray-600">{product.stock || 0}</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center mt-4">
                        <div className="flex space-x-1">
                          <button className="text-[#FDC700] hover:text-[#FDC700]/80 p-2 rounded-full hover:bg-[#FDC700]/10 transition-colors" title="View">
                            <FaEye />
                          </button>
                          <button className="text-blue-600 hover:text-blue-900 p-2 rounded-full hover:bg-blue-100 transition-colors" title="Edit">
                            <FaEdit />
                          </button>
                        </div>
                        <button 
                          onClick={() => handleDelete(product._id)}
                          className="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-100 transition-colors" title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductList;