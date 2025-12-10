const express = require("express");
require("dotenv").config();
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { authSeller, authUser } = require("../Middleware/AuthMiddleWare");
const upload = require("../Middleware/Multer");

const { 
    CreateOrder, 
    OrderPendingList, 
    OrderList,
    OrdersUser,
    SingleOrderDetails,
    CancelOerder,
    OrderSellerTotal
} = require("../Controller/OrderController");

const router = express.Router();


// ======================
// USER ROUTES
// ======================

// Create new order (after payment)
router.post('/create-order', authUser, CreateOrder);

// Fetch all orders of user
router.get('/all-orders-user', authUser, OrdersUser);

// Fetch single order details by order ID
router.get('/order-user/:id', authUser, SingleOrderDetails);

// Cancel Order

router.post('/order-cancel/:id',authUser,CancelOerder)


// ======================
// SELLER ROUTES
// ======================

// Fetch all pending orders for seller
router.get('/pending-order-confirm', authSeller, OrderPendingList);

router.get('/all-order-seller',authSeller,OrderSellerTotal)

// Confirm / Decline / List orders
router.get('/orders', authSeller, OrderList);


module.exports = router;
