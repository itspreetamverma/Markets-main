const mongoose = require("mongoose")

const ConectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log("The Mongo Database Conected")
    } catch (error) {
        console.log("Error Occured ",error)
    }
    
}

module.exports = ConectDb