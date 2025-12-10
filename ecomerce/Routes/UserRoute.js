const express = require("express")
const { UserRegister, RegisterVerifyOtp, UserLogin, ForgotPass, VerifyOtp, ResetPassword, UpdatePassword, UserLogout } = require("../Controller/UserController")
const { verify } = require("jsonwebtoken")
const {authUser,verifyRegisterToken} = require("../Middleware/AuthMiddleWare")
const router = express.Router()
const preventAuthIfLoggedIn = (req,res,next) => {
    const authHeader = req.headers['authorization']
    if (authHeader) {
        return res.status(400).json({message : "you are already logged in"})
    }
    next()
}

router.post("/register",UserRegister)
router.post("/register-otp",verifyRegisterToken,RegisterVerifyOtp)
router.post("/login",preventAuthIfLoggedIn,UserLogin)
router.post("/logout",UserLogout)
router.post("/forget-pass",ForgotPass)
router.post("/verify-otp",verifyRegisterToken,VerifyOtp)
router.post("/new-password",authUser,ResetPassword)
router.post("/update-password",UpdatePassword)

module.exports = router