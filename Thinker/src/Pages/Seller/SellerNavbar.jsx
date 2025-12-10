import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  FaHome, 
  FaBox, 
  FaShoppingCart, 
  FaChartLine, 
  FaCog, 
  FaBell, 
  FaUserCircle, 
  FaSearch, 
  FaBars, 
  FaTimes, 
  FaSignOutAlt,
  FaChevronDown,
  FaUserPlus,
  FaSignInAlt,
  FaUser,
  FaStore,
  FaMoneyBillWave,
  FaChartBar,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt
} from 'react-icons/fa';
import { SellerLogout } from '../../Store/AuthSeller';

const SellerNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Get authentication state from Redux
  const { token, seller } = useSelector((state) => state.sellerAuth);
  const isAuthenticated = !!token;

  // Close menus when location changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    setAccountMenuOpen(false);
  }, [location]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuOpen && !e.target.closest('.user-menu')) {
        setUserMenuOpen(false);
      }
      if (accountMenuOpen && !e.target.closest('.account-menu')) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen, accountMenuOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  // Navigation links configuration
  const navLinks = [
    { name: 'Home', path: '/seller/sellerpublichome', icon: <FaHome className="mr-2" /> },
    { name: 'Products', path: '/seller/sellerproducts', icon: <FaBox className="mr-2" /> },
    { name: 'Orders', path: '/seller/sellerorders', icon: <FaShoppingCart className="mr-2" /> },
    { name: 'Create Product', path: '/seller/sellerscreateproduct', icon: <FaCog className="mr-2" /> },
    { name: 'Dashboard', path: '/seller/sellerdashboard', icon: <FaCog className="mr-2" /> }
  ];

  // User menu items
  const userMenuItems = [
    { 
      name: 'My Profile', 
      path: '/seller/sellerprofile', 
      icon: <FaUser className="mr-2" />,
      description: 'View and edit your profile information'
    },
    { 
      name: 'Store Settings', 
      path: '/seller', 
      icon: <FaStore className="mr-2" />,
      description: 'Manage your store settings and preferences'
    },
    { 
      name: 'Payment Methods', 
      path: '/seller', 
      icon: <FaMoneyBillWave className="mr-2" />,
      description: 'Manage your payment methods and payouts'
    },
    { 
      name: 'Reports', 
      path: '/seller', 
      icon: <FaChartBar className="mr-2" />,
      description: 'View sales reports and analytics'
    },
    { 
      name: 'Sign out', 
      path: '/sellerlogin', 
      icon: <FaSignOutAlt className="mr-2" />,
      description: 'Sign out of your account',
      action: () => {
        dispatch(SellerLogout());
        navigate('/sellerlogin');
      }
    }
  ];

  // Account menu items for non-authenticated users
  const accountMenuItems = [
    { 
      name: 'Login', 
      path: '/seller/sellerlogin', 
      icon: <FaSignInAlt className="mr-2" />,
      action: () => navigate('/seller/sellerlogin')
    },
    { 
      name: 'Sign Up', 
      path: '/seller/sellersignup', 
      icon: <FaUserPlus className="mr-2" />,
      action: () => navigate('/seller/sellersignup')
    }
  ];

  // Check if a link is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleSearch = (e) => {
    e.preventDefault();
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <>
      <nav className="bg-white text-gray-800 shadow-lg sticky top-0 z-50 border-b border-[#FDC700]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link
                to="/seller"
                className="flex items-center space-x-1 transition-transform hover:scale-105"
              >
                <div className=" p-1 rounded-md flex items-center justify-center">
                  <img
                    src="https://cdn-icons-png.flaticon.com/128/743/743007.png"
                    alt="icon"
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <span className="font-bold text-xl text-gray-800">Marketo Hub</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-1">
                {navLinks.map((link) => (
                  <Link 
                    key={link.name}
                    to={link.path} 
                    className={`px-4 py-2 rounded-md text-sm font-medium flex items-center transition-all duration-200 ${
                      isActive(link.path) 
                        ? 'bg-[#FDC700]/10 text-[#FDC700]' 
                        : 'text-gray-600 hover:bg-[#FDC700]/5 hover:text-[#FDC700]'
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right side icons */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Search Bar */}
              <div className={`relative rounded-md ${isSearchFocused ? 'bg-[#FDC700]/5' : ''} transition-colors duration-200`}>
                <form onSubmit={handleSearch} className="flex items-center">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    placeholder="Search..."
                    className="bg-transparent text-gray-800 placeholder-gray-500 py-2 pl-10 pr-4 rounded-md focus:outline-none focus:ring-1 focus:ring-[#FDC700] w-40 lg:w-64 transition-all duration-200"
                  />
                  <button 
                    type="submit" 
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-[#FDC700] transition-colors duration-200"
                  >
                    <FaSearch className="h-4 w-4" />
                  </button>
                </form>
              </div>
              
              {/* Authentication Section */}
              {!isAuthenticated ? (
                <div className="relative account-menu">
                  <button 
                    onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                    className="flex items-center text-sm focus:outline-none transition-transform duration-200 hover:scale-105"
                  >
                    <div className="flex items-center space-x-2">
                      <div className="bg-[#FDC700]/10 p-2 rounded-full">
                        <FaUser className="h-5 w-5 text-[#FDC700]" />
                      </div>
                      <span className="text-gray-700">Account</span>
                      <FaChevronDown className={`h-4 w-4 text-gray-600 transition-transform duration-200 ${accountMenuOpen ? 'rotate-180' : ''}`} />
                    </div>
                  </button>
                  
                  {accountMenuOpen && (
                    <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white text-gray-800 ring-1 ring-[#FDC700]/30 transition-all duration-200 transform opacity-100 scale-100">
                      {accountMenuItems.map((item) => (
                        <button
                          key={item.name}
                          onClick={item.action}
                          className="block w-full text-left px-4 py-2 text-sm hover:bg-[#FDC700]/10 transition-colors duration-200 flex items-center"
                        >
                          {item.icon}
                          {item.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* User Menu */}
                  <div className="relative user-menu">
                    <button 
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="flex items-center text-sm focus:outline-none transition-transform duration-200 hover:scale-105"
                    >
                      <div className="flex items-center space-x-2">
                        <div className="relative">
                          {seller?.profileImage ? (
                            <img 
                              src={seller.profileImage} 
                              alt={seller.name || 'Seller'} 
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="h-8 w-8 rounded-full bg-[#FDC700] flex items-center justify-center">
                              <span className="text-white font-medium">
                                {(seller?.name || 'Seller').charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <span className="absolute bottom-0 right-0 block h-2 w-2 rounded-full bg-green-400 ring-2 ring-white"></span>
                        </div>
                        <div className="hidden lg:block">
                          <div className="text-sm font-medium text-gray-900">{seller?.name || 'Seller'}</div>
                          <div className="text-xs text-gray-500">Seller Account</div>
                        </div>
                        <FaChevronDown className={`h-4 w-4 text-gray-600 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                      </div>
                    </button>
                    
                    {userMenuOpen && (
                      <div className="origin-top-right absolute right-0 mt-2 w-80 rounded-md shadow-lg py-1 bg-white text-gray-800 ring-1 ring-[#FDC700]/30 transition-all duration-200 transform opacity-100 scale-100">
                        {/* User Profile Header */}
                        <div className="px-4 py-3 border-b border-gray-200">
                          <div className="flex items-center">
                            {seller?.profileImage ? (
                              <img 
                                src={seller.profileImage} 
                                alt={seller.name || 'Seller'} 
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-[#FDC700] flex items-center justify-center">
                                <span className="text-white font-medium">
                                  {(seller?.name || 'Seller').charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                            <div className="ml-3">
                              <p className="text-sm font-medium text-gray-900">{seller?.name || 'Seller'}</p>
                              <p className="text-xs text-gray-500">{seller?.email || 'seller@example.com'}</p>
                            </div>
                          </div>
                        </div>
                        
                        {/* Menu Items */}
                        <div className="py-1">
                          {userMenuItems.map((item) => (
                            <button
                              key={item.name}
                              onClick={item.action || (() => navigate(item.path))}
                              className="block w-full text-left px-4 py-3 text-sm hover:bg-[#FDC700]/10 transition-colors duration-200"
                            >
                              <div className="flex items-center">
                                <div className="text-[#FDC700] mr-3">
                                  {item.icon}
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900">{item.name}</div>
                                  {item.description && (
                                    <div className="text-xs text-gray-500">{item.description}</div>
                                  )}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                        
                        {/* Logout Button */}
                        <div className="px-4 py-3 border-t border-gray-200">
                          <button
                            onClick={() => {
                              dispatch(SellerLogout());
                              navigate('/sellersignup');
                            }}
                            className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                          >
                            <FaSignOutAlt className="mr-2" />
                            Sign out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button 
                onClick={toggleMobileMenu}
                className="inline-flex items-center justify-center p-2 rounded-md hover:bg-[#FDC700]/10 focus:outline-none transition-colors duration-200"
              >
                {mobileMenuOpen ? <FaTimes className="h-6 w-6 text-[#FDC700]" /> : <FaBars className="h-6 w-6 text-[#FDC700]" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar Menu */}
      <div 
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-6 h-full overflow-y-auto">
          {/* Close Button */}
          <div className="flex justify-end mb-6">
            <button 
              onClick={toggleMobileMenu}
              className="text-gray-600 hover:text-gray-900 text-2xl"
            >
              <FaTimes />
            </button>
          </div>

          {/* Mobile Search */}
          <div className="mb-8">
            <form onSubmit={handleSearch} className="flex">
              <input
                type="text"
                placeholder="Search products..."
                className="flex-grow px-4 py-3 rounded-l-xl border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FDC700] transition-all duration-300"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="submit"
                className="px-4 py-3 bg-[#FDC700] text-white rounded-r-xl hover:bg-[#F0B800] transition-all duration-300"
              >
                <FaSearch />
              </button>
            </form>
          </div>

          {/* Authentication Section for Mobile */}
          {!isAuthenticated ? (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Seller Account</h3>
              <div className="space-y-3">
                {accountMenuItems.map((item) => (
                  <button
                    key={item.name}
                    onClick={item.action}
                    className="w-full flex items-center px-4 py-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-all duration-300"
                  >
                    {item.icon}
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Mobile User Profile */}
              <div className="mb-8">
                <div className="flex items-center p-4 bg-gray-50 rounded-xl">
                  {seller?.profileImage ? (
                    <img 
                      src={seller.profileImage} 
                      alt={seller.name || 'Seller'} 
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-[#FDC700] flex items-center justify-center">
                      <span className="text-white font-medium">
                        {(seller?.name || 'Seller').charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{seller?.name || 'Seller'}</p>
                    <p className="text-xs text-gray-500">{seller?.email || 'seller@example.com'}</p>
                  </div>
                </div>
              </div>
              
              {/* Mobile Nav Links */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Navigation</h3>
                <div className="space-y-2">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      to={link.path}
                      onClick={toggleMobileMenu}
                      className={`block px-4 py-3 rounded-lg transition-all duration-300 flex items-center ${
                        isActive(link.path) 
                          ? 'bg-[#FDC700]/10 text-[#FDC700]' 
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      <span className={`mr-3 ${
                        isActive(link.path) ? 'text-[#FDC700]' : 'text-gray-600'
                      }`}>
                        {link.icon}
                      </span>
                      {link.name}
                    </Link>
                  ))}
                </div>
              </div>
              
              {/* Mobile Notifications */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Notifications</h3>
                <div className="flex items-center p-4 bg-gray-50 rounded-xl">
                  <button className="p-3 rounded-full bg-[#FDC700]/10 relative mr-4">
                    <FaBell className="h-5 w-5 text-[#FDC700]" />
                    {notificationCount > 0 && (
                      <span className="absolute top-0 right-0 bg-[#FDC700] text-white rounded-full text-xs h-5 w-5 flex items-center justify-center">
                        {notificationCount}
                      </span>
                    )}
                  </button>
                  <span className="text-gray-700">You have {notificationCount} new notifications</span>
                </div>
              </div>
              
              {/* Mobile User Menu Items */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Account</h3>
                <div className="space-y-2">
                  {userMenuItems.map((item) => (
                    <button
                      key={item.name}
                      onClick={item.action || (() => navigate(item.path))}
                      className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-100 transition-all duration-300"
                    >
                      <div className="flex items-center">
                        <div className="text-[#FDC700] mr-3">
                          {item.icon}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{item.name}</div>
                          {item.description && (
                            <div className="text-xs text-gray-500">{item.description}</div>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Mobile Logout Button */}
              <div className="mt-auto">
                <button
                  onClick={() => {
                    dispatch(SellerLogout());
                    navigate('/sellerlogin');
                    toggleMobileMenu();
                  }}
                  className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <FaSignOutAlt className="mr-2" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Overlay when mobile menu is open */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={toggleMobileMenu}
        ></div>
      )}
    </>
  );
};

export default SellerNavbar;