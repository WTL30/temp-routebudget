// controllers/notificationController.js
const { Notification, Admin } = require("../models");

// ✅ Send a new notification
exports.sendNotification = async (req, res) => {
  try {
    const { recipientId, recipientType, message } = req.body;

    if (!recipientId || !recipientType || !message) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const notification = await Notification.create({
      recipientId,
      recipientType,
      message,
    });

    res.status(201).json({ success: true, notification });
  } catch (error) {
    console.error("Send Notification Error:", error);
    res.status(500).json({ success: false, message: "Failed to send notification" });
  }
};

// ✅ Fetch all notifications (latest first)
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      include: [{ model: Admin, as: "recipient", attributes: ["id", "name", "email"] }],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ success: true, notifications });
  } catch (error) {
    console.error("Get Notifications Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch notifications" });
  }
};