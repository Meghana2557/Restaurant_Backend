
const Vendor = require("../models/Vendor");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Firm = require("../models/Firm");
const Product = require("../models/Product");

const vendorRegister = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingVendor = await Vendor.findOne({
            email: normalizedEmail
        });

        if (existingVendor) {
            return res.status(409).json({
                success: false,
                message: "Email already exists!"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newVendor = await Vendor.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        return res.status(201).json({
            success: true,
            message: "Vendor registered successfully",
            vendor: {
                _id: newVendor._id,
                name: newVendor.name,
                email: newVendor.email
            }
        });

    } catch (error) {
        console.error("Vendor registration error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already exists!"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const vendorLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (!process.env.SECRET_KEY) {
            console.error("SECRET_KEY is missing");

            return res.status(500).json({
                success: false,
                message: "Server authentication is not configured"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const vendor = await Vendor.findOne({
            email: normalizedEmail
        });

        if (!vendor) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            vendor.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { vendorId: vendor._id },
            process.env.SECRET_KEY,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            vendorId: vendor._id
        });

    } catch (error) {
        console.error("Vendor login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getallVendors = async (req, res) => {
    try {
        const vendors = await Vendor.find()
            .select("-password")
            .populate("firm");

        return res.status(200).json({ vendors });

    } catch (error) {
        console.error("Get vendors error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch vendors"
        });
    }
};

const getSingleRecord = async (req, res) => {
    try {
        const vendorId = req.params.id;

if (req.vendorId.toString() !== vendorId) {
    return res.status(403).json({
        success: false,
        message: "You are not authorized to view this vendor"
    });
}
        if (!vendorId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vendor ID"
            });
        }

        const vendor = await Vendor.findById(vendorId)
            .select("-password")
            .populate("firm");

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "No vendor found"
            });
        }

        const vendorFirmId = vendor.firm.length > 0
            ? vendor.firm[0]._id
            : null;

        return res.status(200).json({
            success: true,
            vendorId: vendor._id,
            vendorFirmId,
            vendor: {
                _id: vendor._id,
                name: vendor.name,
                email: vendor.email,
                firm: vendor.firm
            }
        });

    } catch (error) {
        console.error("Get single vendor error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch vendor details"
        });
    }
};


const deleteVendor = async (req, res) => {
    try {
        const vendorId = req.params.id;

        if (!/^[0-9a-fA-F]{24}$/.test(vendorId)) {
            return res.status(400).json({
                message: "Invalid vendor ID"
            });
        }

        // Only the logged-in vendor can delete their own account
        if (req.vendorId.toString() !== vendorId) {
            return res.status(403).json({
                message: "You are not authorized to delete this vendor"
            });
        }

        const vendor = await Vendor.findById(vendorId);

        if (!vendor) {
            return res.status(404).json({
                message: "Vendor not found"
            });
        }

        // Find all firms associated with this vendor
        const firms = await Firm.find({
            vendor: vendorId
        });

        const firmIds = [
            ...new Set([
                ...vendor.firm.map(id => id.toString()),
                ...firms.map(firm => firm._id.toString())
            ])
        ];

        // Delete products belonging to those firms
        if (firmIds.length > 0) {
            await Product.deleteMany({
                firm: { $in: firmIds }
            });

            // Delete associated firms
            await Firm.deleteMany({
                _id: { $in: firmIds }
            });
        }

        // Finally delete vendor
        await Vendor.findByIdAndDelete(vendorId);

        return res.status(200).json({
            success: true,
            message: "Vendor, firms and products deleted successfully"
        });

    } catch (error) {
        console.error("Delete vendor error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete vendor"
        });
    }
};

module.exports = {
    vendorRegister,
    vendorLogin,
    getallVendors,
    getSingleRecord,
    deleteVendor
};