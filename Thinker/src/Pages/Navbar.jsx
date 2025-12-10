// src/Pages/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, userLogout } from '../Store/authSlice';
import {
  RiUserLine,
  RiSearchLine,
  RiHeartLine,
  RiShoppingCartLine,
  RiMenu3Line,
  RiCloseLine
} from 'react-icons/ri';
import { FaStore } from 'react-icons/fa';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);
  const { cartCount, wishlist } = useSelector((state) => state.cart);
  
  // Calculate wishlist count
  const wishlistCount = wishlist ? wishlist.length : 0;

  // Function to check if a link is active
  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      closeMobileMenu();
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    closeMobileMenu();
  };

  // Dynamic classes
  const bgColor = isScrolled
    ? 'bg-white bg-opacity-95 backdrop-blur-lg shadow-lg border-b border-gray-100'
    : 'bg-white';
  const textColor = isScrolled ? 'text-gray-800' : 'text-gray-800';
  const hoverTextColor = isScrolled ? 'hover:text-[#FDC700]' : 'hover:text-[#FDC700]';

  return (
    <>
      <nav
        className={`sticky top-0 left-0 w-full z-50 transition-all duration-500 ${bgColor}`}
        style={{ WebkitBackdropFilter: isScrolled ? 'blur(12px)' : 'none' }}
      >
        <div className="max-w-screen-xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 cursor-pointer group" onClick={closeMobileMenu}>
            <div className="relative">
              <img
                src="https://cdn-icons-png.flaticon.com/128/743/743007.png"
                alt="logo"
                className="w-12 h-12 transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            <h1 className={`text-3xl font-bold tracking-wider ${textColor} transition-colors duration-300`}>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-800 to-gray-600">
                Marketo.
              </span>
            </h1>
          </Link>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 mx-8">
            <form onSubmit={handleSearch} className="w-full flex">
              <input
                type="text"
                placeholder="Search products, categories, brands..."
                className={`flex-grow px-5 py-3 rounded-l-xl border focus:outline-none focus:ring-2 transition-all duration-300 ${
                  isScrolled 
                    ? 'bg-gray-50 text-gray-800 border-gray-200 placeholder-gray-500 focus:ring-[#FDC700]' 
                    : 'bg-gray-50 text-gray-800 border-gray-200 placeholder-gray-500 focus:ring-[#FDC700]'
                }`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="submit"
                className={`px-6 py-3 rounded-r-xl font-medium transition-all duration-300 flex items-center ${
                  isScrolled 
                    ? 'bg-[#FDC700] text-white hover:bg-[#F0B800]' 
                    : 'bg-[#FDC700] text-white hover:bg-[#F0B800]'
                }`}
              >
                <RiSearchLine className="text-xl" />
              </button>
            </form>
          </div>

          {/* Desktop Icons + Auth Buttons */}
          <div className={`hidden md:flex items-center space-x-6 text-2xl ${textColor}`}>
            <Link 
              to="/profile" 
              aria-label="Profile" 
              className={`p-2 rounded-full transition-all duration-300 ${
                isActive('/profile') 
                  ? 'bg-[#FDC700] text-white' 
                  : `hover:bg-gray-100 ${hoverTextColor}`
              }`}
              onClick={closeMobileMenu}
            >
              <RiUserLine />
            </Link>
            
            {/* Wishlist Icon with Badge */}
            <Link 
              to="/wishlist" 
              aria-label="Wishlist" 
              className={`relative p-2 rounded-full transition-all duration-300 ${
                isActive('/wishlist') 
                  ? 'bg-[#FDC700] text-white' 
                  : `hover:bg-gray-100 ${hoverTextColor}`
              }`}
              onClick={closeMobileMenu}
            >
              <RiHeartLine />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FDC700] text-white text-xs px-2 py-0.5 rounded-full font-bold shadow-md">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>
            
            {/* Cart Icon with Badge */}
            <Link 
              to="/cart" 
              className={`relative p-2 rounded-full transition-all duration-300 ${
                isActive('/cart') 
                  ? 'bg-[#FDC700] text-white' 
                  : `hover:bg-gray-100 ${hoverTextColor}`
              }`} 
              aria-label="Cart"
              onClick={closeMobileMenu}
            >
              <RiShoppingCartLine />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FDC700] text-white text-xs px-2 py-0.5 rounded-full font-bold shadow-md">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
            
            {/* Seller Link */}
            <Link
              to="/seller"
              className={`px-4 py-2 text-sm font-semibold rounded-lg flex items-center transition-all duration-300 ${
                isActive('/seller') 
                  ? 'bg-[#FDC700] text-white' 
                  : `bg-gray-100 hover:bg-gray-200 ${textColor} ${hoverTextColor}`
              }`}
              onClick={closeMobileMenu}
            >
              <FaStore className="mr-2" /> Seller
            </Link>
            
            {/* Authentication Buttons */}
            {token ? (
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-gray-800 text-white hover:bg-gray-900 transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                    isActive('/login') 
                      ? 'bg-[#FDC700] text-white' 
                      : `bg-gray-100 hover:bg-gray-200 ${textColor} ${hoverTextColor}`
                  }`}
                  onClick={closeMobileMenu}
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 shadow-md hover:shadow-lg ${
                    isActive('/signup') 
                      ? 'bg-gray-800 text-white' 
                      : 'bg-[#FDC700] text-white hover:bg-[#F0B800]'
                  }`}
                  onClick={closeMobileMenu}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className={`md:hidden text-3xl cursor-pointer p-2 rounded-full hover:bg-gray-100 transition-all duration-300 ${textColor}`} onClick={toggleMobileMenu}>
            {isMobileMenuOpen ? <RiCloseLine /> : <RiMenu3Line />}
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar Menu */}
      <div 
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-6 h-full overflow-y-auto">
          {/* Close Button */}
          <div className="flex justify-end mb-6">
            <button 
              onClick={toggleMobileMenu}
              className="text-gray-600 hover:text-gray-900 text-2xl"
            >
              <RiCloseLine />
            </button>
          </div>

          {/* Mobile Search */}
          <div className="mb-8">
            <form onSubmit={handleSearch} className="w-full flex">
              <input
                type="text"
                placeholder="Search products..."
                className="flex-grow px-4 py-3 rounded-l-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FDC700]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="submit"
                className="px-4 py-3 rounded-r-lg bg-[#FDC700] text-white"
              >
                <RiSearchLine />
              </button>
            </form>
          </div>

          {/* Mobile Nav Links */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Navigation</h3>
            <div className="space-y-2">
              {[
                { name: 'HOME', path: '/' },
                { name: 'PRODUCT', path: '/product' },
                { name: 'CONTACT', path: '/contact' }
              ].map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={closeMobileMenu}
                  className={`block text-lg font-medium py-3 px-4 rounded-lg transition-all duration-300 flex items-center ${
                    isActive(item.path) 
                      ? 'bg-[#FDC700] text-white' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full mr-3 ${
                    isActive(item.path) ? 'bg-white' : 'bg-[#FDC700]'
                  }`}></span>
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Seller Link (Mobile) */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Seller</h3>
            <Link
              to="/seller"
              onClick={closeMobileMenu}
              className={`flex items-center text-lg font-medium py-3 px-4 rounded-lg transition-all duration-300 ${
                isActive('/seller') 
                  ? 'bg-[#FDC700] text-white' 
                  : 'hover:bg-gray-100'
              }`}
            >
              <FaStore className={`mr-3 ${
                isActive('/seller') ? 'text-white' : 'text-[#FDC700]'
              }`} /> Seller Dashboard
            </Link>
          </div>

          {/* Authentication Section (Mobile) */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Account</h3>
            {token ? (
              <button
                onClick={handleLogout}
                className="w-full px-4 py-3 text-sm font-semibold rounded-lg bg-gray-800 text-white hover:bg-gray-900 transition-all duration-300 shadow-md"
              >
                Logout
              </button>
            ) : (
              <div className="space-y-3">
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className={`block w-full px-4 py-3 text-center text-sm font-semibold rounded-lg transition-all duration-300 ${
                    isActive('/login') 
                      ? 'bg-[#FDC700] text-white' 
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={closeMobileMenu}
                  className={`block w-full px-4 py-3 text-center text-sm font-semibold rounded-lg transition-all duration-300 shadow-md ${
                    isActive('/signup') 
                      ? 'bg-gray-800 text-white' 
                      : 'bg-[#FDC700] text-white hover:bg-[#F0B800]'
                  }`}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Icons */}
          <div className="pt-4 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Quick Access</h3>
            <div className="flex space-x-6 justify-center">
              <Link 
                to="/profile" 
                aria-label="Profile" 
                className={`p-3 rounded-full transition-all duration-300 ${
                  isActive('/profile') 
                    ? 'bg-[#FDC700] text-white' 
                    : 'hover:bg-gray-100'
                }`}
                onClick={closeMobileMenu}
              >
                <RiUserLine className="text-2xl" />
              </Link>
              
              {/* Wishlist Icon with Badge (Mobile) */}
              <Link 
                to="/wishlist" 
                aria-label="Wishlist" 
                className={`relative p-3 rounded-full transition-all duration-300 ${
                  isActive('/wishlist') 
                    ? 'bg-[#FDC700] text-white' 
                    : 'hover:bg-gray-100'
                }`}
                onClick={closeMobileMenu}
              >
                <RiHeartLine className="text-2xl" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#FDC700] text-white text-xs px-2 py-0.5 rounded-full font-bold shadow-md">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                )}
              </Link>
              
              {/* Cart Icon with Badge (Mobile) */}
              <Link 
                to="/cart" 
                aria-label="Cart" 
                className={`relative p-3 rounded-full transition-all duration-300 ${
                  isActive('/cart') 
                    ? 'bg-[#FDC700] text-white' 
                    : 'hover:bg-gray-100'
                }`}
                onClick={closeMobileMenu}
              >
                <RiShoppingCartLine className="text-2xl" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#FDC700] text-white text-xs px-2 py-0.5 rounded-full font-bold shadow-md">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay when mobile menu is open */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={toggleMobileMenu}
        ></div>
      )}
    </>
  );
};

export default Navbar;