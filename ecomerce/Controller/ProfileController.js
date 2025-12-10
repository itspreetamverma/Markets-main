const mongoose = require("mongoose")
const crypto = require("crypto")
const cloudinary = require("cloudinary").v2
require("dotenv").config()
const nodemailer = require("nodemailer")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const UserModel = require("../Model/UserModel")
const userModel = require("../Model/UserModel")

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET
});


exports.getProfile = async (req,res) => {
    try {
        const userId = req.user.id
        const user = await userModel.findById(userId).select("-password -__v")
        if (!user) {
         return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            profile: user
        });
    } catch (error) {
        console.error("Error fetching profile:", error)
        res.status(500).json({ message: "Internal server error" })
    }
}

exports.updateProfile = async (req,res) =>{
    try {
        const userId = req.user.id
        const updateData = req.body
        
        // prevent sensitive updates
        delete updateData.password
        delete updateData.email
        delete updateData.phone

        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            { $set : updateData },
            { new: true, runValidators: true }
        ).select("-password -__v")

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            profile: updatedUser
        });

    } catch (error) {
        console.error("Error updating profile:", error)
        res.status(500).json({ message: "Internal server error" })
    }
}

exports.updateProfileImage = async (req,res) => {
    try {
        
        if (!req.file) {
            return res.status(400).json({ message: "No image uploaded" });
        }
        const imagePath = req.file.path

        const userId = req.user.id
        if (!userId) {
            return res.status(400).json({ message: "User not be register" })
        }
        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            {$set : {"profile.profileImage":imagePath}},
            {new:true,runValidators:true}
        
        )
        res.status(200).json({
            success: true,
            message: "Profile image updated successfully",
            profile: updatedUser
        });
    } catch (error) {
        console.error("Error updating profile image:", error)
        res.status(500).json({ message: "Internal server error" })
    }
}

exports.DeleteProfileImage = async (req,res) => {
    try {
        const userId = req.user.id

        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            { $set: { "profile.profileImage": null } },
            { new: true }
        ).select("-password -__v");

        res.status(200).json({
            success: true,
            message: "Profile image removed successfully",
            profile: updatedUser
        });

    } catch (error) {
        console.error("Error deleting profile image:", error)
        res.status(500).json({ message: "Internal server error" })
    }
}
