require('dotenv').config();
const Product = require("../Model/ProductModel")
const User = require("../Model/UserModel")

// Fixed typo: VeiwCart → ViewCart
exports.ViewCart = async (req, res) => {
   try {
      // Fixed: Use req.user.id instead of req.user
      const UserId = req.user.id;

      const ExistUser = await User.findById(UserId).populate("cart.product")
      if (!ExistUser) {
         return res.status(404).json({ message: "User not found" });
      }
      res.status(200).json({
         message: "Cart fetched successfully",
         cart: ExistUser.cart
      })
   } catch (error) {
      console.error("Error in ViewCart:", error);
      res.status(500).json({ message: "Something went wrong", error });
   }
}

exports.AddToCart = async (req, res) => {
   try {
       const { item } = req.body;
       const productId = req.params.productId;
       
       // Fixed: Use req.user.id instead of req.user
       const id = req.user.id;
       
       if (!item || item < 1) {
           return res.status(400).json({ message: "Quantity is required and must be at least 1" });
       }
       
       const ExistProduct = await Product.findOne({ref_Id: productId});
       
       if (!ExistProduct) {
           return res.status(404).json({ message: "Product not found" });
       }

       if (item > ExistProduct.stock) {
           return res.status(400).json({ message: "Not enough stock available" });
       }

       const user = await User.findById(id);
       if (!user) {
           return res.status(401).json({ message: "User not found" });
       }

       const cartIndex = user.cart.findIndex(
           (c) => c.product.toString() === ExistProduct._id.toString()
       );

       if (cartIndex > -1) {
           user.cart[cartIndex].quantity += item;
           user.cart[cartIndex].price = ExistProduct.price * user.cart[cartIndex].quantity;  
       } else {
           user.cart.push({
               product: ExistProduct._id,
               quantity: item,
               price: ExistProduct.price * item
           });
       }

       await user.save();
       await user.populate("cart.product");
       
       res.status(200).json({
           message: "Product added to Cart",
           cart: user.cart
       });
       
   } catch (error) {
       console.error("Error in AddToCart:", error);
       res.status(500).json({ message: "Something went wrong", error: error.message });
   }
}

exports.RemoveProductCart = async (req, res) => {
   try {
     const { productId } = req.params;
     const userId = req.user.id;
 
     const user = await User.findById(userId);
     if (!user) {
       return res.status(404).json({ message: "User not found" });
     }
 
     const product = await Product.findOne({ ref_Id: productId });
     if (!product) {
       return res.status(404).json({ message: "Product not found" });
     }
 
     const cartItem = user.cart.find(item => item.product.toString() === product._id.toString());
 
     if (!cartItem) {
       return res.status(404).json({ message: "Product not found in cart" });
     }
 
     // Decrease quantity or remove product
     if (cartItem.quantity > 1) {
       cartItem.quantity -= 1;
       cartItem.price = product.price * cartItem.quantity;
     } else {
       user.cart = user.cart.filter(item => item.product.toString() !== product._id.toString());
     }
 
     await user.save();
     await user.populate("cart.product");
 
     res.status(200).json({
       message: "Product quantity reduced successfully",
       cart: user.cart
     });
 
   } catch (error) {
     console.error("Error in RemoveProductCart:", error);
     res.status(500).json({ message: "Something went wrong", error });
   }
 };

exports.UpdatedCart = async (req, res) => {
  try {
    const { productId } = req.params
    // Fixed: Destructure quantity from req.body
    const { quantity } = req.body
    const userId = req.user.id
    
    if(quantity === undefined || quantity < 1){
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }
    
    // Fixed: Use findById instead of findOneAndUpdate
    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const product = await Product.findOne({ref_Id: productId})
    if (!product) {
      return res.status(404).json({ message: "Product not found" });      
    }
    
    if (quantity > product.stock) {
      return res.status(400).json({ 
        message: `Only ${product.stock} items available in stock` 
      });
    }

    const cartItemIndex = user.cart.findIndex(
      item => item.product.toString() === product._id.toString()
    ) 
    
    if (cartItemIndex === -1) {
      return res.status(404).json({ message: "Product not found in cart" });
    }
    
    user.cart[cartItemIndex].quantity = quantity
    user.cart[cartItemIndex].price = product.price * quantity

    await user.save()
    await user.populate("cart.product")
    
    res.status(200).json({
      message: "Cart updated successfully",
      cart: user.cart
    });

  } catch (error) {
    console.error("Error in UpdatedCart:", error);
    res.status(500).json({ 
      message: "Something went wrong", 
      error: error.message 
    });
  }
}

exports.RemoveProductFromCart = async (req, res) => {
  try {
    const { productId } = req.params
    const userId = req.user.id
    
    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({ message: "User not found" });      
    }
    
    const product = await Product.findOne({ref_Id: productId})
    if (!product) {
      return res.status(404).json({ message: "Product not found" });      
    }
    
    // Fixed typo: intitialLength → initialLength
    const initialLength = user.cart.length
    user.cart = user.cart.filter(item => item.product.toString() !== product._id.toString())
    
    if (user.cart.length === initialLength) {
      return res.status(404).json({ message: "Product not found in cart" });
    }
    
    await user.save()
    await user.populate('cart.product')
    
    res.status(200).json({
      message: "Product removed from cart",
      cart: user.cart
    });

  } catch (error) {
    console.error("Error in RemoveProductFromCart:", error);
    res.status(500).json({ 
      message: "Something went wrong", 
      error: error.message 
    });
  }
}

exports.AddressSaved = async (req, res) => {
  try {
    const { FullName, PhoneNumber, AddressLine1, AddressLine2, City, State, PostalCode, Country } = req.body;
    const userId = req.user.id;
    
    if (!FullName || !PhoneNumber || !AddressLine1 || !AddressLine2 || !City || !State || !PostalCode || !Country) {
      return res.status(400).json({ message: "All required address fields must be provided" });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    } 

    user.address = {
      fullName: FullName,
      phoneNumber: PhoneNumber,
      addressLine1: AddressLine1,
      addressLine2: AddressLine2,
      city: City,
      state: State,
      postalCode: PostalCode,
      country: Country
    };

    await user.save();
    res.status(200).json({ 
      message: "Address saved successfully", 
      address: user.address 
    });
  } catch (error) {
    console.error("Error saving address:", error);
    res.status(500).json({ 
      message: "Something went wrong while saving address", 
      error: error.message 
    });
  }
}
exports.GetAddress = async (req,res) => {
  try {
    const userId = req.user.id
    const user = await User.findById(userId).select('address')
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ 
      message: "Address fetched successfully", 
      address: user.address 
    });
  } catch (error) {
     console.error("Error fetching address:", error);
    res.status(500).json({ 
      message: "Something went wrong while fetching address", 
      error: error.message 
    });
  }
}

exports.ClearCart = async (req,res) => {
  try {
    const userId = req.user.id
    const user = await User.findById(userId).select('cart')
     if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    user.cart = []
    await user.save()
   return res.status(200).json({
      message: "Cart cleared successfully",
      cart: user.cart
    });
  } catch (error) {
     console.error("Error fetching address:", error);
    res.status(500).json({ 
      message: "Something went wrong while fetching address", 
      error: error.message 
    });
  }
}

// exports.Placeorder = async (req,res) => {
//   try {
//     const userId = req.user.id;
//     const user = await User.findById(userId).populate('cart.product')

//   } catch (error) {
    
//   }
// }