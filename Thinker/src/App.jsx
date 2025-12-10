// src/App.js
import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Layouts
import PublicLayout from './Pages/PublicLayout.jsx';
import SellerLayout from './Pages/Seller/SellerLayout.jsx';

// Pages
import Home from './Pages/Home.jsx';
import Cart from './Pages/Cart.jsx';
import Login from './Pages/Login.jsx';
import SignUpPage from './Pages/SignUpPage.jsx';
import ForgotPasswordPage from './Pages/ForgotPasswordPage.jsx';
import DashboardPage from './Pages/DashboardPage.jsx';

// Routes
import PrivateRoute from './Components/PrivateRoute.jsx';
import PublicRoute from './Components/PublicRoute.jsx';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import { clearError, clearMessage } from './Store/authSlice.jsx';
import SellerLogin from './Pages/Seller/SellerLogin.jsx';
import SellerCreateAccount from './Pages/Seller/SellerSignup.jsx';
import CreateProduct from './Pages/CreateProduct.jsx';
import ProductList from './Pages/ProductAllShown.jsx';
import SellerOrderManagement from './Pages/Seller/SellerOrderManegment.jsx';
import Footer from './Pages/Seller/Footer.jsx';
import ProductPage from './Pages/SingleProductPage.jsx';
import ProductListPage from './Pages/Product.jsx';
import WishlistPage from './Pages/WishListPage.jsx';
import ProfilePage from './Pages/UserProfile.jsx';
import Contact from './Pages/Contact.jsx';
import OrdersPage from './Pages/OrderPage.jsx';
import SingleOrderPage from './Pages/SingleOrderPage.jsx';
import SellerHomePage from './Pages/Seller/SellerHomePage.jsx';
import SellerProfile from './Pages/Seller/SellerProfile.jsx';
import SuccessPage from './Pages/OrderSuccess.jsx';
import ScrollToTop from './Components/ScrollToTop.jsx';
import PublicSellerHome from './Pages/Seller/PublicSeller.jsx';

const App = () => {
  const location = useLocation()
  const dispatch = useDispatch();
  const { error, message } = useSelector((state) => state.auth);
  const hideFooterRoutes = ['/login', '/signup', '/forgot-password', '/seller/sellerlogin', '/seller/sellersignup'];
  const shouldHideFooter = hideFooterRoutes.includes(location.pathname)

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        dispatch(clearMessage());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message, dispatch]);

  return (
    <div>
      <ScrollToTop/>
      <Routes>

        {/* ✅ Public Routes with PublicLayout (Navbar visible) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/product" element={<ProductListPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path='/profile' element={<ProfilePage />} />
          <Route path='/contact' element={<Contact/>}/>
          <Route path='/orders' element={<OrdersPage/>}/>
          <Route path="/orders/:orderId" element={<SingleOrderPage />} />
          <Route path="/order-success" element={<SuccessPage />} />

          {/* Public Auth Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicRoute>
                <SignUpPage />
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <ForgotPasswordPage />
              </PublicRoute>
            }
          />
        </Route>

        {/* ✅ Seller Routes with SellerLayout (SellerNavbar visible) */}
        <Route path="/seller" element={<SellerLayout />}>
          <Route index element={<PublicSellerHome />} />
          
          <Route path="sellerpublichome" element={<PublicSellerHome/>} />
          <Route path='sellerdashboard' element={<SellerHomePage/>}/>
          <Route path="sellerproducts" element={<ProductList />} />
          <Route path="sellerorders" element={<SellerOrderManagement />} />
          <Route path="sellerscreateproduct" element={<CreateProduct />} />
          <Route path="sellerprofile" element={<SellerProfile/>} />
          <Route path="sellerlogin" element={<SellerLogin />} />
          <Route path="sellersignup" element={<SellerCreateAccount />} />
        </Route>


        {/* ✅ Protected Route (outside public layout) */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          }
        />

        {/* 🔁 Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
      {!shouldHideFooter && <Footer />}
    </div>
  );
};

export default App;
