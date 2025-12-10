const express = require("express")
const { UserRegister, RegisterVerifyOtp, UserLogin, ForgotPass, VerifyOtp, ResetPassword, UpdatePassword, UserLogout } = require("../Controller/UserController")
const { verify } = require("jsonwebtoken")
const {authUser,verifyRegisterToken} = require("../Middleware/AuthMiddleWare")
const { getProfile, updateProfile, updateProfileImage, DeleteProfileImage } = require("../Controller/ProfileController")
const { route } = require("./UserRoute")
const multer = require("multer")
const upload = require("../Middleware/Multer")
const router = express.Router()
const preventAuthIfLoggedIn = (req,res,next) => {
    const authHeader = req.headers['authorization']
    if (authHeader) {
        return res.status(400).json({message : "you are already logged in"})
    }
    next()
}

router.get("/profile",authUser,getProfile)

router.put("/profile-updated",authUser,updateProfile)

router.post("/profile-upload-image", authUser, (req, res, next) => {
    upload.single("image")(req, res, function(err) {
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        next();
    });
}, updateProfileImage);

router.delete("/profile/delete-image",authUser,DeleteProfileImage)

module.exports = router