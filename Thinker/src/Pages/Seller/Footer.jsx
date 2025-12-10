import React from "react";
import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaTwitter,
  FaPinterestP,
  FaInstagram,
} from "react-icons/fa";

const QuickLinks = [
  {name:"My Account", path :'/profile'},
  {name:"Orders",path:'/orders'},
  {name :"Wishlist",path:'/wishlist'},
  {name :"Cart",path:'/cart'},
  {name:'Shop',path:'/product'},
  {name:'Contact Us',path:'/contact'}
]

const SellerLinks = [
  {name:"DashBoard", path :'/seller/sellerdashboard'},
  {name:"All Products", path :'/seller/sellerproducts'},
  {name:"All Orders", path :'/seller/sellerorders'},
  {name:"Create Product", path :'/seller/sellerscreateproduct'},
  {name:"Seller Account", path :'/seller/sellerprofile'},
  {name:"Contact Us", path :'/contact'},
]

const Footer = () => {
  return (
    <footer className="bg-white border-t mt-10">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">

        {/* Left Section */}
        <div>
          <Link to="/" className="flex items-center space-x-3 cursor-pointer group">
            <div className="relative">
              <img
                src="https://cdn-icons-png.flaticon.com/128/743/743007.png"
                alt="logo"
                className="w-12 h-12 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12"
              />
            </div>
            <h1 className={`text-3xl font-bold tracking-wider transition-colors duration-300`}>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-800 to-gray-600 group-hover:from-yellow-500 group-hover:to-yellow-600">
                Marketo.
              </span>
            </h1>
          </Link>

          <div className="mt-6 text-gray-700 space-y-2">
            <p className="text-lg font-semibold">Got Question? Call us</p>
            <p className="text-gray-500">24/7</p>
            <p className="text-2xl font-bold hover:text-yellow-500 transition-colors duration-300 cursor-pointer">[80] 1017 197</p>
          </div>

          <div className="mt-4 text-gray-600">
            <p>17 Princess Road, London, Greater</p>
            <p>London NW1 8JR, UK</p>
          </div>
          <Link to="/contact">
            <button className="mt-6 cursor-pointer bg-yellow-400 hover:bg-yellow-500 text-white font-medium px-6 py-3 rounded flex items-center space-x-2 transition-all duration-300 transform hover:scale-105 hover:shadow-lg">
              <span className="transition-transform duration-300 group-hover:scale-110">📍</span>
              <span>View On Map</span>
            </button>
          </Link>
        </div>

        {/* Safe Payments */}
        <div>
          <h3 className="text-lg font-semibold">We Using</h3>
          <p className="text-xl font-semibold mt-2">Safe Payments</p>

          <div className="mt-5 space-x-3">
            <img
              src="https://static-assets-web.flixcart.com/batman-returns/batman-returns/p/images/payment-method-c454fb.svg"
              alt="Skrill"
              className="inline-block w-auto transition-transform duration-300 hover:scale-110 hover:shadow-md rounded"
            />
          </div>

          <p className="mt-6 text-gray-700 font-medium">Secured by:</p>

          <div className="mt-3 flex items-center space-x-4">
            <img
              src="https://img.freepik.com/premium-vector/secure-sign-symbol-badge-button-commerce-business-website-vector-stock-illustration_618588-343.jpg?semt=ais_incoming&w=740&q=80"
              alt="Norton"
              className="w-28 transition-transform duration-300 hover:scale-110 hover:shadow-md rounded"
            />
            <img
              src="https://www.creativefabrica.com/wp-content/uploads/2021/06/05/Online-payment-secure-pay-icon-Graphics-12982947-1.jpg"
              alt="McAfee"
              className="w-28 transition-transform duration-300 hover:scale-110 hover:shadow-md rounded"
            />
          </div>
        </div>

        {/* Our Stores */}
        <div>
          <h3 className="font-bold text-lg mb-4 text-gray-800 group-hover:text-yellow-500 transition-colors duration-300">Seller</h3>
          <ul className="space-y-2 text-gray-600">
            {SellerLinks.map((link,index)=>(
              <Link to={link.path} key={index}>
                <li className="group flex items-center py-1 transition-all duration-300">
                  <span className="w-0 h-0.5 bg-yellow-400 transition-all duration-300 group-hover:w-2 mr-2"></span>
                  <span className="group-hover:text-yellow-500 group-hover:translate-x-1 transition-all duration-300">{link.name}</span>
                </li>
              </Link>
            ))}
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-bold text-lg mb-4 text-gray-800 group-hover:text-yellow-500 transition-colors duration-300">Quick Links</h3>
          <ul className="space-y-2 text-gray-600">
            {QuickLinks.map((link,index)=>(
              <Link to={link.path} key={index}>
                <li className="group flex items-center py-1 transition-all duration-300">
                  <span className="w-0 h-0.5 bg-yellow-400 transition-all duration-300 group-hover:w-2 mr-2"></span>
                  <span className="group-hover:text-yellow-500 group-hover:translate-x-1 transition-all duration-300">{link.name}</span>
                </li>
              </Link>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-yellow-400 py-4">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-sm text-gray-800">
          <p>© 2021 <span className="font-semibold hover:text-gray-900 transition-colors duration-300 cursor-pointer">XpeedStudio</span> All Rights Reserved</p>

          {/* Social Icons */}
          <div className="flex items-center space-x-6 mt-3 md:mt-0">
            <a href="#" className="text-gray-800 hover:text-white transition-colors duration-300 transform hover:scale-125">
              <FaFacebookF />
            </a>
            <a href="#" className="text-gray-800 hover:text-white transition-colors duration-300 transform hover:scale-125">
              <FaTwitter />
            </a>
            <a href="#" className="text-gray-800 hover:text-white transition-colors duration-300 transform hover:scale-125">
              <FaPinterestP />
            </a>
            <a href="#" className="text-gray-800 hover:text-white transition-colors duration-300 transform hover:scale-125">
              <FaInstagram />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;