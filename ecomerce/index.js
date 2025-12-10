const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const ConectDb = require("./config/db")
const UserRoute = require("./Routes/UserRoute")
const AdminRoute = require("./Routes/AdminRoute")
const ProductRoute = require("./Routes/ProductRoute")
const CartRoute = require("./Routes/CartRoute")
const OrderedRoute = require("./Routes/OrderRoute")
const WishListRoute = require("./Routes/WishListRoute")
const ProfileRoute = require("./Routes/ProfileRoute")
dotenv.config()
ConectDb()
const app = express()
const PORT = process.env.PORT
app.use(express.json())

app.use(cors({
 origin: [
  'http://localhost:5173',
  'https://markets-1.onrender.com'   // React deployed URL
],
credentials: true
}));
app.use('/uploads', express.static('uploads'));

app.use(express.urlencoded({ extended: true }));
app.use("/ecomerce.com/v1/user",UserRoute)
app.use("/ecomerce.com/v1/seller",AdminRoute)
app.use("/ecomerce.com/v1/product",ProductRoute)
app.use("/ecomerce.com/v1/cart",CartRoute)
app.use("/ecomerce.com/v1/order",OrderedRoute)
app.use("/ecomerce.com/v1/wishlist",WishListRoute)
app.use("/ecomerce.com/v1/profile-user",ProfileRoute)




app.get("/",(req,res)=> {
    res.send("Hello I am World!")
})
// app.use((err, req, res, next) => {
//   console.error(err.stack)
//   res.status(500).json({ message: "Something broke!" })
// })

app.listen(PORT,()=> {
    console.log(`Server is running on the ${PORT}`)
})
