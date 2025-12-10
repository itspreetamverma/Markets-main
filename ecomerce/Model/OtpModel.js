const mongoose = require("mongoose")

const OtpSchema = new mongoose.Schema({
    email :String,
    otp : String,
    expireAt :{type:Date,default:Date.now,expires:600}
})