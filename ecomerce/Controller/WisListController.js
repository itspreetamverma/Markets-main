require('dotenv').config();
const Product = require("../Model/ProductModel")
const User = require("../Model/UserModel")

exports.ViewWishList = async (req,res) => {
    try {
        const UserId = req.user.id;
        const ExistUser = await User.findById(UserId).populate("wishList.ProductId")
        if (!ExistUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({
            message: "WishList fetched successfully",
            wishList: ExistUser.wishList
        })
    } catch (error) {
        console.error("Error in ViewWishList:", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}

exports.AddToWishList = async (req,res)=>{
    try {
        const productId = req.params.productId
        const UserId = req.user.id;
        const ExistProduct = await Product.findOne({ref_Id:productId})
        if (!ExistProduct) {
            return res.status(404).json({ message: "Product not found" });
        } 
        const user = await User.findById(UserId)
        if (!user){
            return res.status(401).json({ message: "User not found" });
        }
        const wishListIndex = user.wishList.findIndex(
            (w) => w.ProductId.toString() === ExistProduct._id.toString()
        )
        if (wishListIndex !== -1) {
            return res.status(400).json({ message: "Product already in wishlist" });
        }
        user.wishList.push({ProductId:ExistProduct._id})
        await user.save()
        res.status(200).json({ message: "Product added to wishlist successfully" });

    } catch (error) {
        console.error("Error in AddToWishList:", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}

exports.RemoveFromWishList = async (req,res)=>{
    try {
        const productId = req.params.productId
        const UserId = req.user.id;
        const user = await User.findById(UserId)
        if (!user) {
           return res.status(401).json({ message: "User not found" });
        }
        const ExistProduct = await Product.findOne({ref_Id:productId})
        if (!ExistProduct) {
            return res.status(404).json({ message: "Product not found" });
        }
        
        const wishListIndex = user.wishList.findIndex(
            (w) => w.ProductId.toString() === ExistProduct._id.toString()
        )
        if (wishListIndex == -1) {
            return res.status(400).json({ message: "Product not in wishlist" });
        }

        user.wishList.splice(wishListIndex,1)
        await user.save()
        res.status(200).json({ message: "Product removed from wishlist successfully" ,
            wishListIndex : user.wishList
        });
        
    } catch (error) {
        console.error("Error in RemoveFromWishList:", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}

exports.RemoveAllWishlistProducts = async (req, res) => {
    try {
        const UserId = req.user.id;
        const user = await User.findById(UserId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.wishList.length === 0) {
            return res.status(400).json({ message: "Wishlist is already empty" });
        }

        user.wishList = [];
        await user.save();

        res.status(200).json({ message: "All products removed from wishlist successfully" });
    } catch (error) {
        console.error("Error in RemoveAllWishlistProducts:", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}
