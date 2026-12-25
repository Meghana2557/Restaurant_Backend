
const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5500;

// Ensure the uploads directory exists
const uploadsPath = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
}

// CORS configuration
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    ...(process.env.FRONTEND_URL || "")
        .split(",")
        .map((url) => url.trim().replace(/\/$/, ""))
        .filter(Boolean)
];

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow tools such as Postman and same-origin requests
            if (!origin) {
                return callback(null, true);
            }

            const normalizedOrigin = origin.replace(/\/$/, "");

            const isAllowed =
                allowedOrigins.includes(normalizedOrigin) ||
                /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(normalizedOrigin);

            if (isAllowed) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "token", "Authorization"],
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static image access
app.use("/uploads", express.static(uploadsPath));

// API routes
app.use("/vendor", require("./routes/vendorRoute"));
app.use("/firm", require("./routes/firmRoutes"));
app.use("/product", require("./routes/productRoutes"));

// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Restaurant backend is running!"
    });
});

// Unknown route
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error("Server error:", error.message);

    if (error.message === "Not allowed by CORS") {
        return res.status(403).json({
            success: false,
            message: "This frontend origin is not allowed"
        });
    }

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// Connect to MongoDB, then start server
const startServer = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing from environment variables");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();