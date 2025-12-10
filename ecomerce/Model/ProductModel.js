const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    ref_Id: {
        type: String,
        unique: true,
        required: true
    },
    name: {
        type: String,
        required: [true, "Product name is required"],
        trim: true
    },
    title: {
        type: String,
        required: [true, "Product title is required"],
        trim: true
    },
    description: {
        type: String,
        required: [true, "Product description is required"],
        trim: true
    },
    shortDescription: {
        type: String,
        trim: true,
        maxlength: 200  // Fixed typo: maxlenght -> maxlength
    },
    price: {
        type: Number,
        required: [true, "Product price is required"],
        min: 0
    },
    discountPrice: {  // Fixed field name: discountPrice -> discountPrice (was inconsistent)
        type: Number,
        min: 0,
        validate: {
            validator: function(value) {
                return value === undefined || value < this.price;  // Fixed: title.price -> this.price
            },
            message: "Discount Price must be less than original price"
        }
    },
    category: {
        type: String,
        required: [true, "Product category is required"],
        trim: true
    },
    subCategory: {
        type: String,
        trim: true
    },
    brand: {
        type: String,
        trim: true
    },
   SKU: {
        type: String,
        unique: true,
        trim: true,
        required: [true, 'SKU is required'],
        default: function() {
            return `SKU-${this._id ? this._id.toString().slice(-6).toUpperCase() : 'TEMP'}`;
        }
    }, 
   thumbnail: {
        type: String,
        required: [true, "Product thumbnail is required"],
        default: "https://via.placeholder.com/150" // Default placeholder
    },
    images: [{
        type: String,
        required: [true, "Product images are required"],
        trim: true
    }],
    stock: {
        type: Number,
        required: [true, "Product Stock is required"],
        default: 0,
        min: 0
    },
    variants: [{
        size: { type: String, trim: true },
        color: { type: String, trim: true },
        material: { type: String, trim: true },
        price: { type: Number, min: 0 },
        stock: { type: Number, min: 0, default: 0 },
        sku: { type: String, trim: true },
        image: { type: String, trim: true }
    }],
    status: {
        type: String,
        enum: ['active', 'inactive', 'out_of_stock', 'discontinued'],
        default: 'active'
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Admin",
        required: true
    },
    ratings: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        rating: { type: Number, min: 1, max: 5, required: true },
        msg : {type:String,required:true}
    }],
    averageRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 }
}, {
    timestamps: true
});

// Virtual for discount percentage
ProductSchema.virtual('discountPercentage').get(function() {
    if (!this.discountPrice) return 0;  // Fixed: discountedPrice -> discountPrice
    return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

// Virtual for has variants
ProductSchema.virtual('hasVariants').get(function() {
    return this.variants && this.variants.length > 0;
});

// Pre-save hook to update average rating
ProductSchema.pre('save', function(next) {
    if (this.ratings && this.ratings.length > 0) {
        const totalRating = this.ratings.reduce((sum, rating) => sum + rating.rating, 0);
        this.averageRating = totalRating / this.ratings.length;
        this.ratingCount = this.ratings.length;
    } else {
        this.averageRating = 0;
        this.ratingCount = 0;
    }
    next();
});

// Indexes for better query performance
ProductSchema.index({ name: 'text', description: 'text' });  // Removed 'tags' as it's not defined in schema
ProductSchema.index({ category: 1, subCategory: 1 });
ProductSchema.index({ seller: 1 });
ProductSchema.index({ status: 1 });
ProductSchema.index({ createdAt: -1 });

const ProductModel = mongoose.model('Product', ProductSchema);
module.exports = ProductModel;