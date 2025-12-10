const express = require("express");
const {
  createProduct,
  RatingProduct,
  ProductUpdateBysellerId,
  ProductFindByRefId,
  ProductDeleteByRef_Id,
  FindProductBySeller,
  FindAllProduct,
  FindProductById,
  
} = require("../Controller/ProductController");
const { authSeller, authUser } = require("../Middleware/AuthMiddleWare");
const upload = require("../Middleware/Multer");
const router = express.Router();


router.get("/all-product", FindAllProduct);

router.post("/find-product-seller", FindProductBySeller);

router.post(
  "/create-product",
  
  upload.array("images", 5),
  createProduct
);

router.post(
  "/update-product",
  authSeller,
  upload.array("images", 5),
  ProductUpdateBysellerId
);

router.get("/find-product/:ref_Id", FindProductById);
router.post("/delete-product", authSeller, ProductDeleteByRef_Id);

router.post("/rating-product", authUser, RatingProduct);

module.exports = router;
