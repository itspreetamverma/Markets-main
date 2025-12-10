const mongoose = require("mongoose")
const crypto = require("crypto")
require("dotenv").config()
const nodemailer = require("nodemailer")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const UserModel = require("../Model/UserModel")
const userModel = require("../Model/UserModel")
const { Console } = require("console")
const tempUser = {} //Memory store Redis/Db in production
const otpTemplate = (name , otp) => {
    return`<div style="font-family: Arial, sans-serif; background-color:#f4f4f4; padding:20px;">
      <div style="max-width:500px; margin:auto; background:#fff; border-radius:10px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.1);">
        <div style="background:#4CAF50; color:#fff; padding:15px; text-align:center;">
          <h2>Account Verification</h2>
        </div>
        <div style="padding:20px; text-align:center;">
          <p style="font-size:16px;">Hello <strong>${name}</strong>,</p>
          <p style="font-size:14px; color:#555;">Use the OTP below to complete your registration. This OTP will expire in <b>5 minutes</b>.</p>
          <h1 style="background:#f0f0f0; padding:10px; display:inline-block; letter-spacing:5px;">${otp}</h1>
          <p style="margin-top:20px; font-size:12px; color:#999;">If you did not request this, please ignore this email.</p>
        </div>
        <div style="background:#f4f4f4; padding:10px; text-align:center; font-size:12px; color:#777;">
          © ${new Date().getFullYear()} Your Company. All rights reserved.
        </div>
      </div>
    </div>`
}
const forgotPasswordTemplate = (name, otp) => {
  return `
  <div style="font-family: Arial, sans-serif; background-color:#f4f4f4; padding:20px;">
    <div style="max-width:500px; margin:auto; background:#ffffff; border-radius:10px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.1);">
      
      <!-- Header -->
      <div style="background:#2196F3; color:#ffffff; padding:15px; text-align:center;">
        <h2 style="margin:0; font-size:20px; font-weight:600;">Password Reset Request</h2>
      </div>

      <!-- Body -->
      <div style="padding:20px; text-align:center;">
        <p style="font-size:16px; margin:0 0 12px;">Hello <strong>${name}</strong>,</p>
        <p style="font-size:14px; color:#555; margin:0 0 16px;">
          We received a request to reset your password. Please use the OTP below to proceed. 
          This OTP will expire in <b>10 minutes</b>.
        </p>
        
        <!-- OTP Box -->
        <h1 style="background:#f7f7f7; padding:12px 20px; display:inline-block; border:1px solid #ddd; border-radius:6px; font-size:28px; letter-spacing:6px; color:#333;">
          ${otp}
        </h1>

        <p style="margin-top:20px; font-size:12px; color:#999;">
          If you did not request a password reset, please ignore this email.
        </p>
      </div>

      <!-- Footer -->
      <div style="background:#fafafa; padding:12px; text-align:center; font-size:12px; color:#777;">
        © ${new Date().getFullYear()} Your Company. All rights reserved.
      </div>
    </div>
  </div>
  `;
};

exports.UserRegister = async (req, res) => {
    try {
      console.log("Request Body => ", req.body);

        const { name, email, phone, password, confirmPass } = req.body;

        
        if (!name || !email || !phone || !password || !confirmPass) {
            return res.status(400).json({ message: "All Fields Required" });
        } 
        if (password !== confirmPass) {
            return res.status(400).json({ message: "The password does not match" });
        }

        const otp = Math.floor(100000 + Math.random() * 900000);

        
        const Transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL,
                pass: process.env.PASS
            }
        });

        const mailoption = {
            from: process.env.EMAIL,
            to: email,
            subject: 'Your OTP User  Registration ',
            html: otpTemplate(name, otp)
        };

        await Transporter.sendMail(mailoption);
        const token = jwt.sign(
            {name,email,phone,password,otp},
            process.env.JWT_SECRET,
            {expiresIn : "10m"}
        )

        res.json({ message: "OTP sent to your email. Please verify to complete registration.",token });
    } catch (error) {
        console.error("The error occurred...", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
};

exports.RegisterVerifyOtp = async (req,res) => {
    try { 
        const {otp} = req.body
        const decode = req.userPayload
        if (!decode) {
            return res.status(400).json({ message: "Invalid token payload" });

        }
               if (parseInt(otp) !== decode.otp) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        const hashesPassword = await bcrypt.hash(decode.password,10)

        const newUser = new UserModel({
            name : decode.name,
            email : decode.email,
            phone : decode.phone,
            password : hashesPassword
        })

        await newUser.save()

        const loginToken = jwt.sign(
            {id : newUser._id},
            process.env.JWT_SECRET,
            {expiresIn : "7d"}
        )
        res.json({ message: "Registration successful", token: loginToken });
        
    } catch (error) {
         console.error("The error occurred...", error);
        res.status(500).json({ message: "Something went wrong", error });
    }
}

exports.UserLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET 
        );

        res.cookie("token",token,{
          httpOnly : true,
          secure : false , // true in production
          sameSite : "strict",
          maxAge : 7 * 24 * 60 * 60 * 1000 // 7 Days

        } )

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
            token,
        });

    
        
    } catch (error) {
        console.error("The error is occurred...",error)
        res.status(500).json({message : "Something went wrong"},error)
    }
}

exports.UserLogout = (req,res) => {
  res.clearCookie("token").json({
    success : true,
    message : "Logged out successfully",
    path: "/"
  })
} 


exports.ForgotPass = async (req,res) =>{
    try{
        const{email} = req.body;
        if(!email){
            return res.status(400).json({message:"Email Required"})
        }
        const existingUser = await UserModel.findOne({email})
        if(!existingUser){
            return res.status(404).json({message : "User not found  with this email"})
        }


        const otp = Math.floor(100000 + Math.random() * 900000)

        const Transporter = nodemailer.createTransport({
            service: "gmail",
            auth:{
                user:process.env.EMAIL,
                pass:process.env.PASS
            }
        })
        const mailoption = {
            from:process.env.EMAIL,
            to:email,
            subject:'Your OTP for Password Reset',
            html: forgotPasswordTemplate(existingUser.name, otp)
        }
        await Transporter.sendMail(mailoption)
        const token = jwt.sign(
            {email,otp},
            process.env.JWT_SECRET,
            {expiresIn : "7d"}
        )

        res.json({message:"OTP sent to your email",token})  
    }catch (error) {
        console.error("The error is occurred...",error)
        res.status(500).json({message : "Something went wrong"},error)
    }
}

exports.VerifyOtp = async (req,res) => {
    try {
        
        const {otp} = req.body
         const decode = req.userPayload;  // <-- Use userPayload here, NOT req.user or token
    if (!decode) {
      return res.status(400).json({ message: "Invalid token payload" });
    }
        if (parseInt(otp) !== decode.otp){
            return res.status(400).json({ message: "Invalid OTP" });
        }

     const user = await userModel.findOne({email : decode.email})
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }   
        const token = jwt.sign(
            { id: user._id, email: user.email },     
            process.env.JWT_SECRET,
            { expiresIn: "7d" }    
        );
        res.json({ message: "OTP verified successfully", token });
    } catch (error) {
        console.error("The error is occurred...",error)
        res.status(500).json({message : "Something went wrong"},error)  
    }
}

exports.ResetPassword = async (req,res) => {
    try {
        const {newPassword,confirmNewPassword} = req.body
const userId = req.user.id;
        if (newPassword !== confirmNewPassword) {
            return res.status(400).json({ message: "Passwords do not match" });
        }
        // const decode = jwt.verify(token,process.env.JWT_SECRET)
        // const hashesPassword = awwait bcrypt.hash(newPassword,10)
        const hashesPassword = await bcrypt.hash(newPassword,10)
        await UserModel.findOneAndUpdate(
        {_id : userId},
        {password : hashesPassword},
        {new : true}
    )
        res.json({ message: "Password reset successfully" });   

    } catch (error) {
        console.error("The error is occurred...",error)
        res.status(500).json({message : "Something went wrong"},error)  
    }
}

exports.UpdatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmNewPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    const admins = await AdminModel.find();
    let matchedAdmin = null;

    for (const admin of admins) {
      const isPasswordValid = await bcrypt.compare(oldPassword, admin.password);
      if (isPasswordValid) {
        matchedAdmin = admin;
        break;
      }
    }

    if (!matchedAdmin) {
      return res.status(401).json({ message: "Old password is incorrect" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    matchedAdmin.password = hashedPassword;
    await matchedAdmin.save();

    return res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Error in UpdatePassword:", error);
    res.status(500).json({ message: "Something went wrong", error });
  }
};
