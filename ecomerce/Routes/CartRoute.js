const express = require("express")
require("dotenv").config()
const multer = require("multer")
const fs = require("fs")
const path = require("path")
const { authSeller, authUser } = require("../Middleware/AuthMiddleWare")
const upload = require("../Middleware/Multer")
const { route } = require("./ProductRoute")
const { AddToCart, RemoveProductCart, ViewCart, UpdatedCart, RemoveProductFromCart, GetAddress, AddressSaved, ClearCart } = require("../Controller/CartController")

const router = express.Router()

// Fixed: Changed "veiw-cart" to "view-cart" (typo)
router.get("/view-cart", authUser, ViewCart)

// Fixed: Changed "add-to-cart" to "add" for consistency
router.post("/add/:productId", authUser, AddToCart) 

// Fixed: Changed "reduce-to-cart" to "reduce" for consistency
router.put("/reduce/:productId", authUser, RemoveProductCart)

// Fixed: Changed "update-to-cart" to "update" for consistency
router.put('/update/:productId', authUser, UpdatedCart)

// Fixed: Changed "remove-to-cart" to "remove" and changed authSeller to authUser
router.delete('/remove/:productId', authUser, RemoveProductFromCart)

router.get('/address',authUser, GetAddress)

router.post('/address',authUser, AddressSaved)

router.delete('/clear-cart',authUser,ClearCart)

module.exports = router