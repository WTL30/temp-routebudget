const express = require("express");
const router = express.Router();

// Middlewares
const upload = require("../middleware/uploadMiddleware");
const { authMiddleware} = require("../middleware/authMiddleware");
const { driverAuthMiddleware } = require("../middleware/driverAuthMiddleware");
const { cacheResponse } = require("../middleware/cacheMiddleware");

// Controller functions
const {
  assignServicing,
  updateServicingStatus,
  getAssignedServicings,
  getAssignedServicingsAdmin,
  getServicingById
} = require("../controllers/servicingController");

// ✅ Admin assigns a servicing task to a driver
router.post("/assign", authMiddleware, assignServicing);

// ✅ Driver updates servicing status with receipt and cost
router.put("/update/:id",
  driverAuthMiddleware,
  upload.single("receiptImage"),
  updateServicingStatus
);

// ✅ Driver fetches all assigned servicing tasks
router.get("/my-assignments", driverAuthMiddleware, cacheResponse(30 * 1000, "servicing:driver"), getAssignedServicings);

router.get('/', authMiddleware, cacheResponse(30 * 1000, "servicing:admin"), getAssignedServicingsAdmin)

router.get("/:id", authMiddleware, cacheResponse(30 * 1000, "servicing:item"), getServicingById);


module.exports = router;

