const jwt = require("jsonwebtoken")
require("dotenv").config()
const AdminModel = require("../Model/AdminModel")
const UserModel = require("../Model/UserModel")

exports.authSeller = async (req,res,next) => {
    
    try {
         const authHeader = req.header("Authorization");
         if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({message: "Invalid authorization header format. Expected: 'Bearer <token>'" });
        }
        const Token =authHeader.split(' ')[1].trim();
        if (Token.split('.').length !== 3) {
            return res.status(401).json({ message: "Malformed JWT token" });
        }
         
         const decode = jwt.verify(Token,process.env.JWT_SECRET)
        if (!decode || !decode.email) {
            return res.status(401).json({ message: "Invalid token payload" });
        }
        
        req.seller=decode
        next();
    } catch (error) {
        console.error("Token Seller",error);
        res.status(401).json({ message: "Invalid token", error: error.message });
    }   
}

exports.authUser = async (req, res, next) => {
    try {
        const token = req.header("Authorization")?.replace("Bearer ", "")
        
        if (!token) {
            return res.status(401).json({ message: "User Login Required" })
        }
        
        const decode = jwt.verify(token, process.env.JWT_SECRET)  
        
        if (!decode) {
            return res.status(401).json({ message: "Invalid token" }); 
        }
        
        // Find the user in the database
        const user = await UserModel.findById(decode.id)
        
        if (!user) {
            return res.status(403).json({ message: "Not authorized" });
        }
        
        req.user = user
        next() 
    } catch (error) {
        console.error("User Token",error);
        res.status(401).json({ message: "Invalid token", error: error.message });
    }
}
exports.verifyRegisterToken = async (req,res,next) => {
    try {
        const authHeader = req.header("Authorization");
         if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({message: "Invalid authorization header format. Expected: 'Bearer <token>'" });
        }
        const token = authHeader.split(' ')[1].trim();
        if (token.split('.').length !== 3) {
            return res.status(401).json({ message: "Malformed JWT token" });
        }
        
        if (!token || token.split('.').length !== 3) {
             return res.status(401).json({ message: "Malformed JWT token" });
        }
        const decode = jwt.verify(token,process.env.JWT_SECRET)
        if (!decode || !decode.email) {
            return res.status(401).json({ message: "Invalid token payload" });
        }

    req.userPayload = decode
    next()    
    } catch (error) {
        console.error("Token verification failed:", {
            error: error.message,
            token: req.header("Authorization"),
            stack: error.stack
        })
        res.status(401).json({ 
            message: "Invalid or expired registration token",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    
    }
}