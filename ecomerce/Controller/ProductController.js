const mongoose = require('mongoose');
const path = require("path")
const cloudinary = require('cloudinary').v2; // ✅ must be '.v2'
require('dotenv').config();
const multer = require('multer');
const crypto = require('crypto')
// const Product = require("../Model/ProductModel")
const Product = require("../Model/ProductModel")
const User = require("../Model/UserModel")
const jwt = require("jsonwebtoken")
const nodemailer = require("nodemailer");
const AdminModel = require('../Model/AdminModel');
const { log } = require('console');

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET
});

exports.createProduct = async (req, res) => {

    try {
        const {
            name, 
            title, 
            description, 
            shortDescription,
            price, 
            discountPrice,
            category, 
            status,
            subCategory,
            brand,
            SKU,
            stock 
        } = req.body
        
        const SellerId = req.seller;
        const Seller_id = req.SellerId

        // Fixed: Changed 'Price' to 'price' (case-sensitive)
        const requiredFields = ['name', 'title', 'description', 'price', 'category', 'SKU'];
        for (const field of requiredFields) {
            if (!req.body[field]) {
                return res.status(400).json(
                    {message : `${field} is required`}
                )
            }
        }
        
        if (price <= 0) {
            return res.status(400).json({ message: "Price must be greater than 0" });
        }
        
        if (discountPrice && discountPrice >= price) {
            return res.status(400).json(
            {  message: "Discount price must be less than original price" }
            )
        }
        
        if (stock < 0) {
            return res.status(400).json({ message: "Stock cannot be negative" });            
        }
        
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: "At least one image is required" });
        }
        
        // Check if SKU already exists
        const existingProduct = await Product.findOne({ SKU });
        if (existingProduct) {
            return res.status(400).json({ message: "SKU already exists" });
        }
        
        let imageUrl = [];
        let thumbnailUrl = null;
        
        // Fixed: Changed 'req.file' to 'req.files' (plural)
        for (const file of req.files) {
            try {
                const result = await cloudinary.uploader.upload(file.path, {
                    folder: 'products'
                });
                imageUrl.push(result.secure_url);
                
                // Use the first image as thumbnail if not provided separately
                if (!thumbnailUrl) {
                    thumbnailUrl = result.secure_url;
                }
            } catch (uploadError) {
                console.error("Error uploading image:", uploadError);
                return res.status(500).json({ message: "Error uploading image", error: uploadError.message });
            }
        }
        
        const newProduct = new Product({
            ref_Id: crypto.randomBytes(5).toString("hex").toUpperCase(),
            name,
            title,
            description,
            price,
            category,
            SKU,
            thumbnail: thumbnailUrl, // Added required thumbnail field
            images: imageUrl,
            stock: stock || 0,
            seller: SellerId.id,
            shortDescription,
            discountPrice,
            subCategory,
            brand,
            status: status || 'active' // Use provided status or default to 'active'
        });
        
        const savedProduct = await newProduct.save();
        res.status(201).json({ message: "Product created successfully", product: savedProduct });

    } catch (error) {
        console.error("Error creating product:", error);
        res.status(500).json({ message: "Something went wrong", error: error.message });
    }
}
exports.FindProductBySeller = async (req,res) => {
    try {
        const Seller_id = req.seller.id; // ya req.seller._id, depend on auth middleware

if (!Seller_id) {
    return res.status(400).json({ message: "Seller is not authenticated" });
}

const products = await Product.find({ seller: Seller_id });

if (!products || products.length === 0) {
    return res.status(404).json({ message: "No products found for this seller" });
}

res.status(200).json({
    message: "Products fetched successfully",
    count: products.length,
    products
});
        

    } catch (error) {
         console.error("Error find product of Seller :", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}
exports.ProductUpdateBysellerId = async (req, res) => {
    try {
        const { ref_Id, updates } = req.body
        const seller_id = req.seller._id
        if (!ref_Id || !updates) {
            return res.status(400).json({ message: "Product ID and updates are required" });
        }
        const product = await Product.findOne({ ref_Id })
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        if (product.seller.toString() !== seller_id.toString()) {
            return res.status(403).json({ message: "You are not authorized to update this product" });
        }
        const allowFields = ["name", "title", "description", "price", "category", "stock"]
        allowFields.forEach(field => {
            if (updates[field] !== undefined) {
                product[field] = updates[field]
            }
        })
        const updatedProduct = await product.save()
        res.status(200).json({ message: "Product updated successfully", product: updatedProduct })
    } catch (error) {
        console.error("Error updating product:", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}

exports.ProductDeleteByRef_Id = async (req, res) => {
    try {
        const { ref_Id, reason } = req.body
        const seller_id = req.seller._id
        if (!ref_Id || !reason) {
            return res.status(400).json({ message: "Product ID and updates are required" });
        }
        const product = await Product.findOne({ ref_Id })
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        if (product.seller.toString() !== seller_id.toString()) {
            return res.status(403).json({ message: "You are not authorized to delete this product" });
        }
        await Product.deleteOne({ ref_Id })
        res.status(200).json({
            message: "Product deleted successfully",
            deletedProduct: product,
            reason
        });

    } catch (error) {
        console.error("Error delete product:", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}

exports.RatingProduct = async (req, res) => {
    try {
        const { ref_Id, rating, msg } = req.body;
        const userId = req.user._id;

        if (!ref_Id || rating == null) {
            return res.status(400).json({ message: "Product ID and rating are required" });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ message: "Rating must be between 1 and 5" });
        }

        if (!msg || msg.length !== 4) {
            return res.status(400).json({ message: "Rating message must be exactly 4 characters" });
        }

        const product = await Product.findOne({ ref_Id });
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const existingRating = product.ratings.find(r => r.user.toString() === userId.toString());
        if (existingRating) {
            existingRating.rating = rating;
            existingRating.msg = msg;
        } else {
            product.ratings.push({ user: userId, rating, msg });
        }

        product.ratingCount = product.ratings.length;
        const totalRating = product.ratings.reduce((sum, r) => sum + r.rating, 0);
        product.averageRating = +(totalRating / product.ratingCount).toFixed(1);

        await product.save();

        res.status(200).json({
            message: "Rating submitted successfully",
            averageRating: product.averageRating,
            ratingCount: product.ratingCount
        });
    } catch (error) {
        console.error("Error rating product:", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
};

exports.FindAllProduct = async (req,res) => {
    try {
    const All_Product = await Product.find({})
    if (!All_Product || All_Product.length === 0) {
         return res.status(404).json({ message: "No products found" });
    }
    res.status(200).json({
        message : "All products fetched successfully",
        count : All_Product.length,
        products : All_Product
    })
      } 
      catch (error) {
    console.error("Error fetching all products:", error);
    res.status(500).json({ message: "Something went wrong", error: error.message });
  }
};

exports.FindProductById = async (req,res)=>{
    try{
        const {ref_Id} = req.params;
        const product = await Product.findOne({ref_Id})
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json({
            message : "Product fetched successfully",
            product 
        })

    }
    catch(error){
        console.error("Error fetching product by ID:", error);
        res.status(500).json({ message: "Something went wrong", error: error.message });
    }
}

