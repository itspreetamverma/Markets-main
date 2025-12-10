// src/components/HeaderSection.jsx
import React, { useState } from "react";
import { FaBars, FaArrowDown, FaSearch } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";

const HeaderSection = ({ header }) => {
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const [showCategories, setShowCategories] = useState(false);

  return (
    <>
      {/* ======= Top Header Section ======= */}
      <div className="w-full bg-white border-b border-gray-200 py-3 px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
        {/* ======= Left: All Categories ======= */}
        <div
          className="flex items-center justify-between w-full md:w-auto bg-[#FED700] text-gray-900 font-semibold px-4 py-2 rounded-md cursor-pointer hover:bg-[#f0c600] transition"
          onClick={() => setShowCategories(!showCategories)}
        >
          <div className="flex items-center">
            <FaBars className="mr-2 text-gray-800" />
            <span>All Categories</span>
          </div>
          <FaArrowDown className="ml-2 text-gray-800" />
        </div>

        {/* ======= Mobile Dropdown (for categories) ======= */}
        {showCategories && (
          <div className="w-full md:hidden bg-gray-50 border border-gray-200 rounded-md mt-2 shadow-sm">
            <ul className="text-gray-700 text-sm divide-y divide-gray-200">
              <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Electronics</li>
              <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Fashion</li>
              <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Home & Kitchen</li>
              <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Sports</li>
              <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">Beauty</li>
            </ul>
          </div>
        )}

        {/* ======= Middle: Search Bar ======= */}
        <div className="flex w-full md:flex-1 max-w-3xl border border-gray-300 rounded-md overflow-hidden mt-2 md:mt-0">
          <input
            type="text"
            placeholder="Find your product"
            className="flex-grow px-4 py-2 text-sm focus:outline-none text-gray-700"
          />
          <div className="hidden lg:flex items-center border-l border-gray-300 px-4 text-gray-500 text-sm">
            All Categories
            <FaArrowDown className="ml-2" />
          </div>
          <button className="bg-[#FED700] px-4 py-2 hover:bg-[#f0c600] transition flex items-center justify-center">
            <FaSearch className="text-gray-900" />
          </button>
        </div>

        {/* ======= Right: Black Friday Offer ======= */}
        <div className="hidden md:block border border-gray-300 rounded-md px-6 py-3 text-center bg-white">
          <p className="text-blue-700 font-bold uppercase text-sm">Black Friday</p>
          <p className="text-xs text-gray-500">Get 45% Off!</p>
        </div>
      </div>

      {/* ======= Breadcrumb Section ======= */}
      {!isHomePage && (
        <div className="w-full bg-gray-50 py-3 px-4 md:px-6 text-sm text-gray-600">
          <div className="max-w-7xl mx-auto flex items-center space-x-2">
            <Link to="/" className="hover:text-[#FED700] transition font-medium">
              Home
            </Link>
            <span>&gt;</span>
            <span className="font-semibold text-gray-800">{header}</span>
          </div>
        </div>
      )}
    </>
  );
};

export default HeaderSection;
