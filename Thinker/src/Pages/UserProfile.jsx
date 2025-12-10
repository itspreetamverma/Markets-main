// src/Pages/ProfilePage.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { 
  FaUpload, FaTrash, FaSave, FaInfoCircle, FaUser, FaEnvelope, FaPhone, FaCalendarAlt, FaVenusMars, FaEdit, FaTimes
} from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const token = localStorage.getItem("token");

  // Fetch profile
  const fetchProfile = async () => {
    if (!token) {
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get(
        `${API_BASE_URL}/ecomerce.com/v1/profile-user/profile`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfile(res.data.profile);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Handle profile data update
  const handleUpdate = async () => {
    setLoading(true);
    try {
      // Update profile fields
      await axios.put(
        `${API_BASE_URL}/ecomerce.com/v1/profile-user/profile-updated`,
        profile,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // If new image selected, upload separately
      if (image) {
        const formData = new FormData();
        formData.append("image", image);
        await axios.post(
          `${API_BASE_URL}/ecomerce.com/v1/profile-user/profile-upload-image`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      toast.success("Profile updated successfully!");
      setEditing(false);
      setImage(null);
      setImagePreview(null);
      fetchProfile();
    } catch (err) {
      console.error(err);
      toast.error("Update failed!");
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e, section, field) => {
    const { value } = e.target;
    if (section) {
      setProfile(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value,
        },
      }));
    } else {
      setProfile(prev => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  // Handle image change
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Handle image delete
  const handleImageDelete = async () => {
    try {
      await axios.delete(
        `${API_BASE_URL}/ecomerce.com/v1/profile-user/profile-image-delete`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Profile image deleted!");
      setProfile(prev => ({
        ...prev,
        profile: { ...prev.profile, profileImage: null }
      }));
      setImagePreview(null);
    } catch (err) {
      toast.error("Failed to delete image!");
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditing(false);
    setImage(null);
    setImagePreview(null);
    fetchProfile();
  };

  if (loading && !profile.name) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#FDC700] mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">

          {/* Header */}
          <div className="bg-gradient-to-r from-[#FDC700] to-[#F9D342] p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">My Profile</h1>
            <p className="text-white opacity-90 mt-1">Manage your account information</p>
          </div>

          {/* Quick Navigation */}
          <div className="flex flex-wrap gap-2 sm:gap-4 p-4 bg-gray-50 border-b">
            <Link to='/profile'>
              <button className="bg-[#FDC700] text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:bg-[#e6b500] flex items-center">
                <FaUser className="mr-2" /> Profile
              </button>
            </Link>
            <Link to="/orders">
              <button className="bg-white text-gray-700 px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:bg-gray-100 border border-gray-200 flex items-center">
                Orders
              </button>
            </Link>
            <Link to="/wishlist">
              <button className="bg-white text-gray-700 px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:bg-gray-100 border border-gray-200 flex items-center">
                Wishlist
              </button>
            </Link>
            <Link to="/cart">
              <button className="bg-white text-gray-700 px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:bg-gray-100 border border-gray-200 flex items-center">
                Cart
              </button>
            </Link>
          </div>

          {/* Profile Info */}
          <div className="p-6 sm:p-8">
            <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
              
              {/* Profile Image */}
              <div className="relative flex-shrink-0">
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden border-4 border-white shadow-lg">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/9203/9203764.png"
                    
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>

                {editing && (
                  <div className="absolute bottom-0 right-0 flex space-x-2">
                    <label className="bg-[#FDC700] p-2 rounded-full cursor-pointer text-white shadow-md hover:bg-[#e6b500] transition-colors duration-300">
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                      <FaUpload />
                    </label>
                    {profile.profile?.profileImage && (
                      <button
                        onClick={handleImageDelete}
                        className="bg-red-500 p-2 rounded-full text-white shadow-md hover:bg-red-600 transition-colors duration-300"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Basic Info */}
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold text-gray-800">{profile.name || ""}</h2>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-center md:justify-start text-gray-600">
                    <FaEnvelope className="mr-2 text-[#FDC700]" />
                    <span>{profile.email || ""}</span>
                  </div>
                  <div className="flex items-center justify-center md:justify-start text-gray-600">
                    <FaPhone className="mr-2 text-[#FDC700]" />
                    <span>{profile.phone || ""}</span>
                  </div>
                  <div className="flex items-center justify-center md:justify-start text-gray-600">
                    <FaVenusMars className="mr-2 text-[#FDC700]" />
                    <span>Gender: {profile.profile?.gender || "Not specified"}</span>
                  </div>
                  <div className="flex items-center justify-center md:justify-start text-gray-600">
                    <FaCalendarAlt className="mr-2 text-[#FDC700]" />
                    <span>DOB: {profile.profile?.dob ? profile.profile.dob.split("T")[0] : "Not specified"}</span>
                  </div>
                  <div className="mt-3 text-gray-600 italic">
                    "{profile.profile?.bio || "No bio available"}"
                  </div>
                </div>
                {!editing && (
                  <button
                    onClick={() => setEditing(true)}
                    className="mt-6 bg-[#FDC700] px-6 py-3 rounded-lg text-white font-medium flex items-center justify-center space-x-2 transition-all duration-300 hover:bg-[#e6b500] shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    <FaEdit /> <span>Edit Profile</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Edit Form */}
          {editing && (
            <div className="p-6 sm:p-8 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                  <FaInfoCircle className="text-[#FDC700] mr-2" /> Edit Profile
                </h3>
                <button 
                  onClick={handleCancelEdit}
                  className="text-gray-500 hover:text-gray-700 transition-colors duration-300"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FaUser className="mr-2 text-[#FDC700]" /> Full Name
                  </label>
                  <input
                    type="text"
                    className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all duration-300"
                    value={profile.name || ""}
                    onChange={(e) => handleInputChange(e, null, "name")}
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FaEnvelope className="mr-2 text-[#FDC700]" /> Email
                  </label>
                  <input
                    type="email"
                    className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all duration-300"
                    value={profile.email || ""}
                    onChange={(e) => handleInputChange(e, null, "email")}
                    placeholder="Enter your email"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FaPhone className="mr-2 text-[#FDC700]" /> Phone
                  </label>
                  <input
                    type="tel"
                    className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all duration-300"
                    value={profile.phone || ""}
                    onChange={(e) => handleInputChange(e, null, "phone")}
                    placeholder="Enter your phone number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FaVenusMars className="mr-2 text-[#FDC700]" /> Gender
                  </label>
                  <select
                    className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all duration-300"
                    value={profile.profile?.gender || ""}
                    onChange={(e) => handleInputChange(e, "profile", "gender")}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FaCalendarAlt className="mr-2 text-[#FDC700]" /> Date of Birth
                  </label>
                  <input
                    type="date"
                    className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all duration-300"
                    value={profile.profile?.dob ? profile.profile.dob.split("T")[0] : ""}
                    onChange={(e) => handleInputChange(e, "profile", "dob")}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                  <textarea
                    className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-[#FDC700] focus:border-transparent transition-all duration-300"
                    rows={3}
                    value={profile.profile?.bio || ""}
                    onChange={(e) => handleInputChange(e, "profile", "bio")}
                    placeholder="Tell us about yourself"
                  ></textarea>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-3">
                <button
                  onClick={handleCancelEdit}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium transition-all duration-300 hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="flex items-center justify-center space-x-2 bg-[#FDC700] hover:bg-[#e6b500] text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <FaSave />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ProfilePage;