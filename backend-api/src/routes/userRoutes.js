const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");

// Save Expo push token
router.put("/me/push-token", protect, async (req, res) => {
  try {
    const { pushToken } = req.body;
    if (!pushToken) return res.status(400).json({ message: "Push token required" });

    req.user.pushToken = pushToken;
    await req.user.save();

    res.json({ message: "Push token updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;