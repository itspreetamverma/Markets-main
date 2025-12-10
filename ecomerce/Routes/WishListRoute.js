const express = require("express")
require("dotenv").config()
const AdminModel =  require("../Model/AdminModel")
const { authSeller, authUser } = require("../Middleware/AuthMiddleWare")
const { ViewWishList, AddToWishList, RemoveFromWishList, RemoveAllWishlistProducts } = require("../Controller/WisListController")
// const { route } = require("./UserRoute")
const router = express.Router()

router.get("/view-wishlist",authUser,ViewWishList)

router.delete("/remove-from-wishlist/:productId",authUser,RemoveFromWishList)

router.delete("/remove-all-wishlist/",authUser,RemoveAllWishlistProducts)


router.post("/add-to-wishlist/:productId",authUser,AddToWishList)


module.exports = router