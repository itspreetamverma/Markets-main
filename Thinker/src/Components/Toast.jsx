import React from "react";

const Toast = ({ message, show }) => {
  return (
    <div
      className={`
        fixed top-5 right-5 z-50
        bg-green-600 text-white px-4 py-2 
        rounded-lg shadow-lg transition-all duration-500
        ${show ? "opacity-100 translate-x-0" : "opacity-0 translate-x-20 pointer-events-none"}
      `}
    >
      <div className="flex items-center">
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
        </svg>
        {message}
      </div>
    </div>
  );
};

export default Toast;