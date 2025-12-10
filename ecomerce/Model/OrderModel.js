const mongoose = require("mongoose")

const OrderSchema = new mongoose.Schema({
    user:{
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    seller : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Admin",
        required : true
    },
    product : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Product",
        required : true
    },
    quantity : {
        type : Number,
        required : true,
        min:1
    },
    price : {
        type : Number,
        required : true
    },
    totalAmount : {
        type : Number,
        required : true
    },
    status : {
        type : String,
        enum : ["pending","shipped","delivered","cancelled"],
        default : "pending"
    },
    shippingAddress : {
        fullName : {type : String,required:true},
        phone : {type : String,required:true},
        addressLine1 : {type : String,required:true},
        addressLine2 : {type : String},
        city : {type : String, required : true},
        state : {type : String,required:true},
        postalCode : {type:String,required:true},
        country : {type : String,required:true},

    },
    paymentMethod : {
        type : String,
        enum : ["cod","card","upi","netbanking"],
        default : "cod"
    },
    PaymentStatus : {
        type : String,
        enum : ["pending","paid","failed"],
        default : "pending"
    }
},{timestamps : true})

const OrderModel = mongoose.model("Order",OrderSchema)
module.exports = OrderModel