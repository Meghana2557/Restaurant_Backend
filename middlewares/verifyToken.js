
const jwt = require("jsonwebtoken");
const Vendor = require("../models/Vendor");

const verifyToken = async (req, res, next) => {
    try {
        const token = req.headers.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required"
            });
        }

        if (!process.env.SECRET_KEY) {
            console.error("SECRET_KEY is missing");
            return res.status(500).json({
                success: false,
                message: "Server authentication is not configured"
            });
        }

        const decoded = jwt.verify(token, process.env.SECRET_KEY);

        const vendor = await Vendor.findById(decoded.vendorId);

        if (!vendor) {
            return res.status(401).json({
                success: false,
                message: "Vendor account not found"
            });
        }

        req.vendorId = vendor._id;
        req.vendor = vendor;

        next();
    } catch (error) {
        console.error("Token verification error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token. Please log in again."
        });
    }
};

module.exports = verifyToken;