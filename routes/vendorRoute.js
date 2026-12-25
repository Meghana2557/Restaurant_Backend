
const express = require("express");
const vendorController = require("../controllers/vendorController");
const verifyToken = require("../middlewares/verifyToken");

const router = express.Router();

// Public routes
router.post("/register", vendorController.vendorRegister);
router.post("/login", vendorController.vendorLogin);

// Protected routes
router.get("/all-vendors", verifyToken, vendorController.getallVendors);
router.get("/single/:id", verifyToken, vendorController.getSingleRecord);

// Delete vendor, their firm(s), and associated products
router.delete("/:id", verifyToken, vendorController.deleteVendor);

module.exports = router;