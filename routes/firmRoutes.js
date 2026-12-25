
const express = require("express");
const firmController = require("../controllers/firmController");
const verifyToken = require("../middlewares/verifyToken");

const router = express.Router();

// Add a firm (authentication required)
router.post(
    "/add-firm",
    verifyToken,
    ...firmController.addFirm
);

// Delete a firm (authentication and ownership required)
router.delete(
    "/:firmId",
    verifyToken,
    firmController.deleteFirm
);

module.exports = router;