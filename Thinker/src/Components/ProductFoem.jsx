import React, { useState } from 'react';
import axios from 'axios';
import { FaBox, FaTag, FaDollarSign, FaInfoCircle, FaImage, FaBarcode, FaWarehouse, FaCheckCircle, FaSave, FaTimes, FaPlus, FaTrash, FaUpload } from 'react-icons/fa';

const API_BASE_URL =  import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";


const ProductForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    description: '',
    shortDescription: '',
    price: '',
    discountPrice: '',
    category: '',
    subCategory: '',
    brand: '',
    SKU: '',
    stock: '',
    status: 'active'
  });
  
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      setImages(files);
      
      // Create previews
      const previews = files.map(file => URL.createObjectURL(file));
      setImagePreviews(previews);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      setImages(files);
      
      // Create previews
      const previews = files.map(file => URL.createObjectURL(file));
      setImagePreviews(previews);
    }
  };

  const removeImage = (index) => {
    const newImages = [...images];
    const newPreviews = [...imagePreviews];
    
    newImages.splice(index, 1);
    newPreviews.splice(index, 1);
    
    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const formDataObj = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (value) {
        formDataObj.append(key, value);
      }
    });

    images.forEach(image => {
      formDataObj.append('images', image);
    });

    try {
      const token = localStorage.getItem('sellerToken');
      const response = await axios.post(
        `${API_BASE_URL}/ecomerce.com/v1/product/create-product`,
        formDataObj,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      if (response.status === 201) {
        setSuccess('Product created successfully!');
        setFormData({
          name: '',
          title: '',
          description: '',
          shortDescription: '',
          price: '',
          discountPrice: '',
          category: '',
          subCategory: '',
          brand: '',
          SKU: '',
          stock: '',
          status: 'active'
        });
        setImages([]);
        setImagePreviews([]);
      }
    } catch (err) {
      console.error('Error:', err);
      if (err.response) {
        setError(err.response.data.message || 'Failed to create product');
      } else if (err.request) {
        setError('No response from server. Please try again later.');
      } else {
        setError('An error occurred while creating the product');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center bg-[#FDC700] p-3 rounded-full mb-4">
            <FaPlus className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Product</h1>
          <p className="text-gray-600">Add a new product to your inventory</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
          {/* Progress Bar */}
          <div className="h-2 bg-gray-200">
            <div className="h-full bg-[#FDC700] w-1/2"></div>
          </div>
          
          <div className="p-6 sm:p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md flex items-start">
                <FaTimes className="mt-0.5 mr-3 text-red-500" />
                <span>{error}</span>
              </div>
            )}
            
            {success && (
              <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-md flex items-start">
                <FaCheckCircle className="mt-0.5 mr-3 text-green-500" />
                <span>{success}</span>
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-gray-900 pb-2 border-b border-gray-200">Basic Information</h2>
                  
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                      <FaBox className="mr-2 text-[#FDC700]" />
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                      placeholder="Enter product name"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                      <FaTag className="mr-2 text-[#FDC700]" />
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                      placeholder="Enter product title"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                      <FaInfoCircle className="mr-2 text-[#FDC700]" />
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      required
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                      placeholder="Enter detailed product description"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                      <FaInfoCircle className="mr-2 text-[#FDC700]" />
                      Short Description
                    </label>
                    <textarea
                      name="shortDescription"
                      value={formData.shortDescription}
                      onChange={handleChange}
                      rows={2}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                      placeholder="Enter short product description"
                    />
                  </div>
                </div>
                
                {/* Right Column */}
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-gray-900 pb-2 border-b border-gray-200">Pricing & Inventory</h2>
                  
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                      <FaDollarSign className="mr-2 text-[#FDC700]" />
                      Price ($) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      min="0.01"
                      step="0.01"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                      <FaDollarSign className="mr-2 text-[#FDC700]" />
                      Discount Price ($)
                    </label>
                    <input
                      type="number"
                      name="discountPrice"
                      value={formData.discountPrice}
                      onChange={handleChange}
                      min="0.01"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                      <FaTag className="mr-2 text-[#FDC700]" />
                      Category <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                      placeholder="Enter product category"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                      <FaTag className="mr-2 text-[#FDC700]" />
                      Subcategory
                    </label>
                    <input
                      type="text"
                      name="subCategory"
                      value={formData.subCategory}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                      placeholder="Enter product subcategory"
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                      <FaBox className="mr-2 text-[#FDC700]" />
                      Brand
                    </label>
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                      placeholder="Enter product brand"
                    />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                    <FaBarcode className="mr-2 text-[#FDC700]" />
                    SKU <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="SKU"
                    value={formData.SKU}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                    placeholder="Enter product SKU"
                  />
                </div>
                
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                    <FaWarehouse className="mr-2 text-[#FDC700]" />
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                    placeholder="0"
                  />
                </div>
                
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                    <FaCheckCircle className="mr-2 text-[#FDC700]" />
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FDC700] focus:border-[#FDC700] transition bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="flex items-center text-sm font-medium text-gray-900 mb-2">
                  <FaImage className="mr-2 text-[#FDC700]" />
                  Product Images <span className="text-red-500">*</span>
                </label>
                
                <div 
                  className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors ${
                    dragActive 
                      ? 'border-[#FDC700] bg-[#FDC700]/5' 
                      : 'border-gray-300 bg-white hover:bg-gray-50'
                  }`}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                >
                  <div className="space-y-1 text-center">
                    <div className="flex justify-center">
                      <FaUpload className="mx-auto h-12 w-12 text-gray-400" />
                    </div>
                    <div className="flex text-sm text-gray-600">
                      <label className="relative cursor-pointer bg-white rounded-md font-medium text-[#FDC700] hover:text-[#FDC700]/80 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[#FDC700]">
                        <span>Upload files</span>
                        <input
                          type="file"
                          name="images"
                          onChange={handleImageChange}
                          multiple
                          accept="image/*"
                          required
                          className="sr-only"
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, GIF up to 10MB each
                    </p>
                  </div>
                </div>
                
                {imagePreviews.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Selected Images:</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <div className="aspect-square overflow-hidden rounded-lg border border-gray-300 shadow-sm">
                            <img
                              src={preview}
                              alt={`Preview ${index}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                          >
                            <FaTimes className="h-3 w-3" />
                          </button>
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all rounded-lg">
                            <span className="text-white text-xs font-medium bg-black bg-opacity-50 px-2 py-1 rounded">
                              {index + 1}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end pt-4 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-6 py-3 rounded-lg cursor-pointer font-medium flex items-center shadow-md ${
                    loading ? 'bg-gray-400' : 'bg-[#FDC700] text-gray-900 hover:bg-[#FDC700]/90'
                  } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FDC700] transition-all transform hover:-translate-y-0.5 disabled:transform-none disabled:cursor-not-allowed`}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Product...
                    </>
                  ) : (
                    <>
                      <FaSave className="mr-2" />
                      Create Product
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductForm;