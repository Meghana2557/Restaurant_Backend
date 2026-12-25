
const Firm = require("../models/Firm");
const Vendor = require("../models/Vendor");
const Product = require("../models/Product");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadsPath = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
}

// Image upload configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsPath);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;

        cb(null, filename);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.mimetype)) {
            return cb(new Error("Only JPG, PNG and WEBP images are allowed"));
        }

        cb(null, true);
    }
});

const addFirmHandler = async (req, res) => {
    try {
        const { firmName, area, category, region, offer } = req.body;

        if (!firmName || !area || !category || !region) {
            return res.status(400).json({
                success: false,
                message: "Firm name, area, category and region are required"
            });
        }

        const vendor = await Vendor.findById(req.vendorId);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor not found"
            });
        }

        if (vendor.firm.length > 0) {
            return res.status(400).json({
                success: false,
                message: "A vendor can have only one firm"
            });
        }

        const existingFirm = await Firm.findOne({
            firmName: firmName.trim()
        });

        if (existingFirm) {
            return res.status(409).json({
                success: false,
                message: "A firm with this name already exists"
            });
        }

        const firm = await Firm.create({
            firmName: firmName.trim(),
            area: area.trim(),
            category: Array.isArray(category) ? category : [category],
            region: Array.isArray(region) ? region : [region],
            offer: offer || "",
            image: req.file ? req.file.filename : "",
            vendor: [vendor._id]
        });

        vendor.firm.push(firm._id);
        await vendor.save();

        return res.status(201).json({
            success: true,
            message: "Firm added successfully",
            firmId: firm._id,
            firm
        });

    } catch (error) {
        console.error("Add firm error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A firm with this name already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to add firm"
        });
    }
};


const deleteFirm = async (req, res) => {
    try {
        const firmId = req.params.firmId;

        const firm = await Firm.findById(firmId);

        if (!firm) {
            return res.status(404).json({
                success: false,
                message: "Firm not found"
            });
        }

        // Make sure the logged-in vendor owns this firm
        const isOwner = firm.vendor.some(
            id => id.toString() === req.vendorId.toString()
        );

        if (!isOwner) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this firm"
            });
        }

        // Delete all products belonging to this firm
        await Product.deleteMany({ firm: firmId });

        // Remove firm ID from vendor's firm array
        await Vendor.updateMany(
            { firm: firmId },
            { $pull: { firm: firmId } }
        );

        // Delete the firm
        await Firm.findByIdAndDelete(firmId);

        return res.status(200).json({
            success: true,
            message: "Firm and its products deleted successfully"
        });

    } catch (error) {
        console.error("Delete firm error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete firm"
        });
    }
};

// Export upload middleware with the addFirm handler
module.exports = {
    addFirm: [upload.single("image"), addFirmHandler],
    deleteFirm
};