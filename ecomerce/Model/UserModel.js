const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name Just Be Required"],
    },
    email: {
      type: String,
      require: [true, "Email is required"],
      unique: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        "Please provide a valid email address",
      ],
    },
    phone: {
      type: Number,
      required: [true, "Phone Number is required"],
      unique: true,
      match: [
        /^\+[1-9][0-9]{5,14}$/,
        "Please provide a valid phone number with country code and no leading zero",
      ],
    },
    password: {
      type: String,
      required: [true, "Password must be compulsary"],
      minlength: 8,

      // match: [
      //   /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      //   "Password must be at least 8 characters long and include at least one letter, one number, and one special character",
      // ],
    },

    profile: {
      profileImage: { type: String }, // Cloudinary/Image URL
      gender: { type: String, enum: ["Male", "Female", "Other"] },
      dob: { type: Date }, // Date of birth
      bio: { type: String, maxlength: 200 },

      // Optional but useful
      alternatePhone: { type: String },
      occupation: { type: String },
    },
    address: {
      fullName: { type: String, required: false },
      phoneNumber: { type: String, required: false },
      addressLine1: { type: String, required: false },
      addressLine2: { type: String, required: false },
      city: { type: String, required: false },
      state: { type: String, required: false },
      pinCode: { type: String, required: false },
      country: { type: String, required: false },
    },
    cart: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, default: 1 },
        price: { type: Number, required: true },
      },
    ],

    wishList: [
      {
        ProductId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
      },
    ],
  },

  {
    timestamps: true,
  }
);

const userModel = mongoose.model("User", UserSchema);
module.exports = userModel;
