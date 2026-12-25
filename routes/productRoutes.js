
const express = require("express");
const productController = require("../controllers/productController");
const verifyToken = require("../middlewares/verifyToken");

const router = express.Router();

// Add product (authentication required)
router.post(
    "/add/:firmId",
    verifyToken,
    ...productController.addProduct
);

// Get products belonging to a firm
router.get(
    "/:firmId/products",
    productController.getproductbyFirm
);

// Delete product (authentication and ownership required)
router.delete(
    "/:productId",
    verifyToken,
    productController.deleteProduct
);

module.exports = router;