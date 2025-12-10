const mongoose = require("mongoose");

const AdminSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Admin Name is Required"]
  },
  email: {
    type: String,
    required: [true, "Admin Email is Required"],
    unique: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
      "Please provide a valid email address"
    ]
  },
  phone: {
    type: Number,
    required: [true, "Phone Number must be compulsory"],
    unique: true,
    match: [
      /^\+[1-9][0-9]{5,14}$/,
      "Please provide a valid phone number with country code and no leading zero"
    ]
  },
  password: {
    type: String,
    required: [true, "Password must be compulsory"],
    minlength: 8
  },
  AadharCardNumber: {
    type: Number,
    required: [true, "Aadhar Card must be compulsory"],
    unique: true,
    length: 12
  },

  // ✅ New storeName field added
  storeName: {
    type: String,
    required: [true, "Store name is required"],
    trim: true,
    minlength: [3, "Store name must be at least 3 characters long"]
  }
}, {
  timestamps: true
});

const AdminModel = mongoose.model("Admin", AdminSchema);
module.exports = AdminModel;
