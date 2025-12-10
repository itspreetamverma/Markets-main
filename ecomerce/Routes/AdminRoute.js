const express = require("express");
require("dotenv").config();

const {
  RegisterAdminController,
  LoginAdminController,
  RegisterVerifyOTP,
  ForgetPasswordAdmin,
  VerifyForgetPassAdmin,
  NewAdminPasswoed,
  logoutAdmin,
  AdminProfile
} = require("../Controller/AdminController");

const { authSeller } = require("../Middleware/AuthMiddleWare");

const router = express.Router();

// Block login if already logged in
const preventAuthIfLoggedIn = (req, res, next) => {
 const authHeader = req.headers['authorization']
    if (authHeader) {
        return res.status(400).json({message : "you are already logged in"})
    }
    next()
};

// Create Seller Account
router.post("/create-seller-account", RegisterAdminController);

// Verify Register OTP → no auth needed
router.post("/verify-register-otp-seller", RegisterVerifyOTP);

// Login Seller
router.post("/login-seller", preventAuthIfLoggedIn, LoginAdminController);

// Logout Seller
router.post("/logout", logoutAdmin);

// Forget Password
router.post("/forget-pass-seller", ForgetPasswordAdmin);

// Verify OTP for reset password
router.post("/verify-otp-password-seller",authSeller, VerifyForgetPassAdmin);

// Set new password
router.post("/new-password-seller", authSeller ,NewAdminPasswoed);

router.get("/seller-profile",authSeller,AdminProfile)

module.exports = router;
