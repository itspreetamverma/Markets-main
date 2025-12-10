import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductModal from '../Pages/ProductModal';

const ProductSection = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to get a valid image URL
  const getImageUrl = (image) => {
    if (!image) return '/placeholder-image.jpg';
    
    // If it's already a full URL, return as is
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }
    
    // If it's a relative path, prepend the base URL
    return `http://localhost:3000/${image}`;
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get('http://localhost:3000/ecomerce.com/v1/product/all-product');
        
        let productsData = [];
        
        if (Array.isArray(response.data)) {
          productsData = response.data;
        } else if (response.data && response.data.products && Array.isArray(response.data.products)) {
          productsData = response.data.products;
        } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
          productsData = response.data.data;
        } else {
          console.error("Unexpected API response structure:", response.data);
          setError('Invalid product data format');
        }
        
        setProducts(productsData);
      } catch (err) {
        setError('Failed to fetch products');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <section className="py-12 px-4 max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold text-center mb-10 text-gray-800">Featured Products</h2>
      
      {loading && (
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}
      
      {error && (
        <div className="text-center py-8">
          <p className="text-red-500 text-lg">{error}</p>
        </div>
      )}
      
      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.isArray(products) && products.length > 0 ? (
            products.map(product => (
              <div 
                key={product.id || product._id} 
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                onClick={() => setSelectedProduct(product)}
              >
                <div className="p-4">
                  <div className="h-48 flex items-center justify-center bg-gray-100 rounded-lg">
                    <img 
                      src={getImageUrl(
                        product.image || 
                        product.imageUrl || 
                        (product.images && product.images[0]) || 
                        (product.images && product.images.url) ||
                        '/placeholder-image.jpg'
                      )} 
                      alt={product.name || product.title || 'Product'} 
                      className="max-h-full max-w-full object-contain"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/placeholder-image.jpg';
                      }}
                    />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-800 truncate">
                    {product.name || product.title || 'Unnamed Product'}
                  </h3>
                  <p className="mt-2 text-xl font-bold text-indigo-600">
                    {product.price ? `₹${product.price.toFixed(2)}` : 'Price not available'}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-8">
              <p className="text-gray-500 text-lg">No products available</p>
            </div>
          )}
        </div>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
        />
      )}
    </section>
  );
};

export default ProductSection;