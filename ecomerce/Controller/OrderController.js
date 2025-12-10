const mongoose = require("mongoose");
const path = require("path");
const cloudinary = require("cloudinary").v2; // ✅ must be '.v2'
require("dotenv").config();
const multer = require("multer");
const crypto = require("crypto");
const Product = require("../Model/ProductModel");
const User = require("../Model/UserModel");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const AdminModel = require("../Model/AdminModel");
const Order = require("../Model/OrderModel");
const { error } = require("console");

exports.CreateOrder = async (req, res) => {
  // Fixed typo: shipppingAddress -> shippingAddress
  const { items, shippingAddress, paymentMethod, totalPrice } = req.body;
  const userId = req.user.id;
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (!items || !shippingAddress || !paymentMethod || !totalPrice) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: items, shippingAddress, paymentMethod, totalPrice",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Items must be a non-empty array",
      });
    }

    const user = await User.findById(userId).session(session);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Fixed typo: fullNmae -> fullName
    const requiredAddressFields = [
      "fullName",
      "phone",
      "addressLine1",
      "addressLine2",
      "city",
      "state",
      "postalCode",
      "country",
    ];
    for (const field of requiredAddressFields) {
      if (!shippingAddress[field]) {
        return res.status(400).json({
          success: false,
          message: `Missing required shipping address field: ${field}`,
        });
      }
    }

    const createdOrders = []; // Fixed variable name: createOrders -> createdOrders
    let calculatedTotal = 0;

    for (const item of items) {
      // Fixed condition: !item.quantity <= 0 -> item.quantity <= 0
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: "Each item must have a valid productId and quantity > 0",
        });
      }

      const product = await Product.findById(item.productId).session(session);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product with ID ${item.productId} not found`,
        });
      }
      if (!product.thumbnail || !product.SKU) {
        return res.status(400).json({
          success: false,
          message: `Product ${product.name} is missing required fields (thumbnail or SKU). Please contact support.`,
        });
      }

      // Added product status check
      if (product.status !== "active") {
        return res.status(400).json({
          success: false,
          message: `Product ${product.name} is not available for ordering`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product: ${product.name}`,
        });
      }

      // Fixed condition: product.seller -> !product.seller
      if (!product.seller) {
        return res.status(400).json({
          success: false,
          message: `Product ${product.name} has no seller assigned`,
        });
      }

      // Added discount price consideration
      const price =
        product.discountPrice && product.discountPrice < product.price
          ? product.discountPrice
          : product.price;

      const itemTotal = price * item.quantity;
      calculatedTotal += itemTotal;

      const newOrder = new Order({
        user: userId,
        seller: product.seller,
        product: item.productId,
        quantity: item.quantity,
        price: price, // Use the calculated price
        totalAmount: itemTotal,
        shippingAddress: shippingAddress, // Fixed variable name
        paymentMethod: paymentMethod,
        PaymentStatus: paymentMethod === "cod" ? "pending" : "pending",
      });

      const savedOrder = await newOrder.save({ session });
      createdOrders.push(savedOrder);

      // Update product stock
      product.stock -= item.quantity;
      await product.save({ session });
    }

    if (Math.abs(calculatedTotal - totalPrice) > 0.01) {
      return res.status(400).json({
        success: false,
        message: "Total price mismatch. Possible tampering detected.",
      });
    }

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: "Order(s) created successfully",
      orders: createdOrders, // Fixed variable name
      count: createdOrders.length,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error in Create order", error);
    res.status(500).json({
      message: "Failed to create order",
      success: false,
      error: error.message,
    });
  }
};

exports.OrderPendingList = async (req, res) => {
  try {
    const sellerId = req.seller.id;
    const orders = await Order.find({
      seller: sellerId,
      PaymentStatus: "pending",
    })
      .populate("product")
      .populate("user");
    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.log("Error in pending order list=>", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch pending orders",
      error: error.message,
    });
  }
};

exports.OrderList = async (req, res) => {
  try {
    const { orderId, action } = req.query;
    const sellerId = req.seller.id;

    if (!action) {
      return res
        .status(400)
        .json({ error: "Action is required ( list/ confirmed/ decline ) " });
    }

    if (action === "list") {
      const confirmedOrders = await Order.find({
        seller: sellerId,
        status: "confirmed",
      }).sort({ createdAt: -1 });

      return res.json(confirmedOrders);
    }
    if (!orderId) {
      return res
        .status(400)
        .json({ error: "orderId is required for confirm or decline" });
    }

    if (action === "confirm") {
      const updated = await Order.findOneAndUpdate(
        { _id: orderId, seller: sellerId },
        { status: "confirmed" },
        { new: true }
      );

      if (!updated) {
        return res
          .status(404)
          .json({ error: "Order not found or not authorized" });
      }

      return res.json({
        message: "Order confiremed successfully",
        order: updated,
      });
    }

    if (action === "decline") {
      const updated = await Order.findOneAndUpdate(
        { _id: orderId, seller: sellerId },
        { status: "decline" },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({
          error: "Order not found or not authorized ",
        });
      }
      return res.json({
        message: "Order Decline",
        order: updated,
      });
    }
    return res
      .status(400)
      .json({ error: "Invalid action . Use List / confirmed / decline" });
  } catch (error) {
    console.log("Error in seller order handler =>", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.OrdersUser = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
      return res.status(400).json({ message: "The User Not Be Register !" });
    }

    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
    if (!orders || orders.length === 0) {
      return res.status(404).json({ message: "No orders Found" });
    }

    return res
      .status(200)
      .json({ message: "the Order successfully Fetched", orders });
  } catch (error) {
    console.log("Order Fetching Error => ", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.SingleOrderDetails = async (req, res) => {
  try {
    const orderId = req.params.id;
    const userId = req.user?.id;

    if (!orderId) {
      return res.status(400).json({ message: "Order ID is required!" });
    }

    if (!userId) {
      return res.status(401).json({ message: "User is not authenticated!" });
    }

    // Populate only valid fields
    const orderDetails = await Order.findById(orderId)
      .populate("product") // ✔ product ref exists
      .populate("user") // ✔ user ref exists
      .populate("seller"); // ✔ seller ref exists

    if (!orderDetails) {
      return res.status(404).json({ message: "Order not found!" });
    }

    // Order should have a user
    if (!orderDetails.user) {
      return res.status(400).json({ message: "Order has no user assigned!" });
    }

    // Authorization check
    if (orderDetails.user._id.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorized to access this order!" });
    }

    return res.status(200).json({
      message: "Order details fetched successfully",
      order: orderDetails,
    });
  } catch (error) {
    console.log("Order Detail Fetching Error => ", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.CancelOerder = async (req, res) => {
  try {
    const orderId = req.params.id;
    const userId = req.user.id;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Order not found!" });
    }

    if (order.user.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized!" });
    }

    if (order.status === "shipped" || order.status === "delivered") {
      return res
        .status(400)
        .json({ message: "Order cannot be cancelled now!" });
    }
    const product = await Product.findById(order.product);
    if (product) {
      product.stock += order.quantity;
      await product.save();
    }
    order.status = "cancelled";
    await order.save();
    return res.status(200).json({
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.log("Cancel Order Error =>", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.OrderSellerTotal = async (req, res) => {
  try {
    const sellerId = req.seller?.id;

    if (!sellerId) {
      return res.status(400).json({ message: "Seller ID missing" });
    }

    // Fetch all orders for this seller
    const sellerOrders = await Order.find({ seller: sellerId });

    return res.status(200).json({
      message: "Orders fetched successfully",
      totalOrders: sellerOrders.length,
      orders: sellerOrders
    });

  } catch (error) {
    console.log("All Seller Order Error =>", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
