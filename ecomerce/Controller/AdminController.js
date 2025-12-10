const mongoose = require("mongoose")
require("dotenv").config()
const bcrypt = require("bcrypt")
const nodemailer = require("nodemailer")
const jwt = require("jsonwebtoken")
const AdminModel = require("../Model/AdminModel")
const UserModel = require("../Model/UserModel")

const adminRegisterTemplate = (name, email, tempPassword) => {
  return `
  <div style="font-family: Arial, sans-serif; background-color:#f4f4f4; padding:20px;">
    <div style="max-width:500px; margin:auto; background:#ffffff; border-radius:10px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.1);">

      <!-- Header -->
      <div style="background:#4CAF50; color:#ffffff; padding:15px; text-align:center;">
        <h2 style="margin:0; font-size:20px; font-weight:600;">Welcome to Admin Panel</h2>
      </div>

      <!-- Body -->
      <div style="padding:20px; text-align:center;">
        <p style="font-size:16px; margin:0 0 12px;">Hello <strong>${name}</strong>,</p>
        <p style="font-size:14px; color:#555; margin:0 0 16px;">
          Your admin account has been successfully created for our e-commerce platform.
          Use the credentials below to log in and manage your store.
        </p>

        <!-- Login Details Box -->
        <div style="background:#f7f7f7; padding:15px; border:1px solid #ddd; border-radius:6px; display:inline-block; text-align:left; margin-bottom:16px;">
          <p style="margin:5px 0; font-size:14px;"><strong>Email:</strong> ${email}</p>
          <p style="margin:5px 0; font-size:14px;"><strong>Temporary Password:</strong> ${tempPassword}</p>
        </div>

        <p style="font-size:14px; color:#555; margin:0 0 12px;">
          Please log in and change your password immediately for security purposes.
        </p>

        <a href="https://your-ecommerce-site.com/admin/login" 
           style="display:inline-block; margin-top:12px; padding:10px 20px; background:#4CAF50; color:#fff; text-decoration:none; border-radius:5px; font-weight:bold;">
           Login to Admin Panel
        </a>
      </div>

      <!-- Footer -->
      <div style="background:#fafafa; padding:12px; text-align:center; font-size:12px; color:#777;">
        © ${new Date().getFullYear()} Your E-commerce Company. All rights reserved.
      </div>
    </div>
  </div>
  `;
};

const adminForgotPasswordTemplate = (name, otp) => {
  return `
  <div style="font-family: Arial, sans-serif; background-color:#f4f4f4; padding:20px;">
    <div style="max-width:500px; margin:auto; background:#ffffff; border-radius:10px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.1);">

      <!-- Header -->
      <div style="background:#FF5722; color:#ffffff; padding:15px; text-align:center;">
        <h2 style="margin:0; font-size:20px; font-weight:600;">Admin Password Reset</h2>
      </div>

      <!-- Body -->
      <div style="padding:20px; text-align:center;">
        <p style="font-size:16px; margin:0 0 12px;">Hello <strong>${name}</strong>,</p>
        <p style="font-size:14px; color:#555; margin:0 0 16px;">
          We received a request to reset your Admin account password for our e-commerce platform. 
          Please use the OTP below to reset your password. This OTP is valid for <b>10 minutes</b>.
        </p>
        
        <!-- OTP Box -->
        <h1 style="background:#f7f7f7; padding:12px 20px; display:inline-block; border:1px solid #ddd; border-radius:6px; font-size:28px; letter-spacing:6px; color:#333;">
          ${otp}
        </h1>

        <p style="margin-top:20px; font-size:12px; color:#999;">
          If you did not request a password reset, please ignore this email.
        </p>

        <a href="https://your-ecommerce-site.com/admin/reset-password"
           style="display:inline-block; margin-top:15px; padding:10px 20px; background:#FF5722; color:#fff; text-decoration:none; border-radius:5px; font-weight:bold;">
           Reset Password
        </a>
      </div>

      <!-- Footer -->
      <div style="background:#fafafa; padding:12px; text-align:center; font-size:12px; color:#777;">
        © ${new Date().getFullYear()} Your E-commerce Company. All rights reserved.
      </div>
    </div>
  </div>
  `;
};

// exports.GetAllUser = async (req,res) => {
//   try {
    
//   } catch (error) {
//     console.error("Error Fet All User By Admin:", error);
//          res.status(500).json({ message: "Something went wrong", error });   
//    }
//   }


exports.RegisterAdminController = async (req,res) => {
    try {
        const {name,email,storeName,phone,AadharCardNumber,password,confirmPass} = req.body

        if (!name || !email || !storeName|| !phone || !AadharCardNumber || !password || !confirmPass) {
             return res.status(400).json({ message: "All fields are required" });
        }
        if (password !== confirmPass ) {
          return res.status(400).json({ message: "Password does not match" })
        }
        const existingUser = await UserModel.findOne({email})
        if (!existingUser) {
           return res.status(400).json({ 
                message: "You must be a registered user of our website before becoming an Admin." 
            });
        }
        const otp = Math.floor(1000 + Math.random() * 9000)

        const Transporter = nodemailer.createTransport({
            service : "gmail",
            auth : {
                user : process.env.EMAIL,
                pass : process.env.PASS
            }
        })
        const mailoption = {
            from : process.env.EMAIL,
            to : email,
            subject : "Your OTP Admin Registeration ",
            html : adminRegisterTemplate(name,email,otp)
        }
        await Transporter.sendMail(mailoption)
        const Token = jwt.sign(
            {name,email,phone,storeName,password,otp,AadharCardNumber},
            process.env.JWT_SECRET,
            {expiresIn : "10m"}
        )
        res.json({ message: "OTP sent to your email. Please verify to complete Admin registration.",Token });

    } catch (error) {
         console.error("Error Register Admin:", error);
         res.status(500).json({ message: "Something went wrong", error });    }
}

exports.RegisterVerifyOTP = async (req,res) => {
    try {
        const {otp} = req.body
        const token = req.seller

        
        if (parseInt(otp) !== token.otp) {
            return res.status(400).json({ message: "Invalid OTP" });
        }
        const hashedPassword = await bcrypt.hash(token.password,10)

        const newAdmin = new AdminModel({
            name : token.name,
            email : token.email,
            storeName : token.storeName,
            phone : token.phone,
            password : hashedPassword,
            AadharCardNumber : token.AadharCardNumber
        })

        await newAdmin.save()

        const loginToken = jwt.sign(
            {id : newAdmin._id},
            process.env.JWT_SECRET,
            {expiresIn : "7d"}
        )
        res.json({ message: "Admin Registration successful", Token: loginToken });

        
    } catch (error) {
         console.error("Error Admin Register OTP:", error);
         res.status(500).json({ message: "Something went wrong", error });
    }
} 



exports.LoginAdminController = async (req, res) => {
    try {
        const {email,  password } = req.body; 
        if( !email || !password){
            return res.status(400).json({ message: "All fields are required" });
        }
        const admin = await AdminModel.findOne({email});
        if(!admin){
            return res.status(400).json({message:"Admin not found. Please register first."});
        }
        
        // Normalize both Aadhar card numbers by removing spaces and non-digit characters
        // const normalizeAadhar = (aadhar) => aadhar.replace(/\s/g, '').replace(/\D/g, '');
        // const normalizedInputAadhar = normalizeAadhar(AadharCardNumber);
        // const normalizedStoredAadhar = normalizeAadhar(admin.AadharCardNumber);
        
        // if (normalizedStoredAadhar !== normalizedInputAadhar) {
        //   return res.status(400).json({ message: "AadharCardNumber does not match" })
        // }
        
        const isPasswordValid = await bcrypt.compare(password, admin.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        const Token = jwt.sign(
            {id:admin._id,email:admin.email},
            process.env.JWT_SECRET,
            {expiresIn:"7h"}
        )

        res.cookie("Token",Token,{
           httpOnly : true,
          secure : false , // true in production
          sameSite : "strict",
          maxAge : 7 * 24 * 60 * 60 * 1000 // 7 Days
        })
        res.json({ message: "Admin Login successful", 
          Token,
      success: true
         });

        
    }catch(error){
         console.error("Error in Login Admin:", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}

exports.logoutAdmin = (req,res) => {
  res.clearCookie("adminToken")
  return res.json({ message: "Logout successful" });
}
exports.ForgetPasswordAdmin = async (req,res) => {
    try {
        const {email} = req.body
        const existingAdmin = await AdminModel.findOne({email})

        if (!existingAdmin) {
        return res.status(404).json({message : "Admin not found  with this email"})
        }
        const otp = Math.floor(100000 + Math.random() * 900000)

        const Transporter = nodemailer.createTransport({
            service : "gmail",
            auth : {
                user : process.env.EMAIL,
                pass : process.env.PASS
            }
        })
        const mailoption = {
            from : process.env.EMAIL,
            to : email,
            subject : "Your OTP for Password Reset",
            html : adminForgotPasswordTemplate(existingAdmin.name,otp)
        }
        await Transporter.sendMail(mailoption)
        const token = jwt.sign(
            {id : existingAdmin._id,email,otp},
            process.env.JWT_SECRET,
            {expiresIn : "10m"}
        )
        res.json({message:"OTP sent to your email",token})
    } catch (error) {
          console.error("Error in Forget Password Admin:", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}
exports.VerifyForgetPassAdmin = async (req,res) => {
    try {
        const {otp} = req.body
        const token = req.seller
        // const decode = jwt.verify(token,process.env.JWT_SECRET)
        if (parseInt(otp) !== token.otp) {
         return res.status(400).json({ message: "Invalid OTP" });   
        }
        const Token = jwt.sign(
            {id : token.id,email:token.email},
            process.env.JWT_SECRET,
            {expiresIn:"10m"}

        )
        res.json({ message: "OTP verified successfully", Token });
    } catch (error) {
        console.error("Error in Admin Forget verify otp:", error);
        res.status(500).json({ message: "Something went wrong", error })
    }
}
exports.NewAdminPasswoed = async (req,res) => {
    try {
        const {newPassword,confirmPass} = req.body
        const Token = req.seller
        if (!newPassword || !confirmPass) {
            return res.status(400).json({ message: "All fields are required" });
        }
        if (newPassword !== confirmPass) {
            return res.status(400).json({ message: "Password does not match" });

        }
        
        // const decode = jwt.verify(Token,process.env.JWT_SECRET)
        const hashedPassword = await bcrypt.hash(newPassword,10)
        await AdminModel.findOneAndUpdate(
            {_id : Token.id},
            {password : hashedPassword},
            {new:true}
        )
        res.json({ message: "admin Password reset successfully" }); 

        
    } catch (error) {
        console.error("The error is  occurred in Reset Password...",error)
res.status(500).json({ message: "Something went wrong", error });
    }
}

exports.AdminProfile = async (req, res) => {
  try {
    const sellerId = req.seller.id;

    if (!sellerId) {
      return res.status(400).json({ message: "Seller is not registered" });
    }

    const seller = await AdminModel.findById(sellerId).select("-password");

    if (!seller) {
      return res.status(404).json({ message: "Seller not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Seller profile fetched successfully",
      data: seller
    });

  } catch (error) {
    console.error("AdminProfile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
};










// exports.