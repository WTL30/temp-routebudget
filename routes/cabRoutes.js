const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadFields");
const { addCab, getCabById, getCabs ,cabList,cabExpensive} = require("../controllers/cabController");
const { authMiddleware, isAdmin} = require("../middleware/authMiddleware");
const { cacheResponse } = require("../middleware/cacheMiddleware");

// Route to add a cab
router.post("/add",authMiddleware,isAdmin, upload, addCab);
router.get('/list', authMiddleware, isAdmin, cacheResponse(30 * 1000, "cabs:list"), cabList);
router.get('/cabExpensive', authMiddleware, isAdmin, cacheResponse(30 * 1000, "cabs:expensive"), cabExpensive);
router.get("/:cabNumber", authMiddleware, isAdmin, cacheResponse(30 * 1000, "cabs:item"), getCabById);
router.get("/", authMiddleware, isAdmin, cacheResponse(30 * 1000, "cabs:all"), getCabs);


module.exports = router;
